import type {
  AiErrorCode,
  GeneratedPromptSet,
  PromptInput,
} from "@/types/prompt";
import { buildSystemPrompt } from "@/lib/engine/systemPrompt";
import {
  GEMINI_RESPONSE_SCHEMA,
  buildPromptSetFromAi,
  parseAiPromptOutput,
} from "./promptOutput";

/**
 * Server-only Gemini client. This module is imported exclusively by
 * `src/app/api/generate/route.ts`; it must never be imported from a
 * "use client" component, and the API key must never be logged or returned.
 */

/** Preferred model (overridable per deployment with the `GEMINI_MODEL` env var). */
const PREFERRED_MODEL = process.env.GEMINI_MODEL?.trim() || "gemini-2.5-flash";

/**
 * Fallback models, in order. Google now steers new API keys to
 * `gemini-3.5-flash-lite` (`gemini-2.5-flash` answers 404 "no longer available
 * to new users" for newer accounts), and that model can itself answer 503
 * "high demand" now and then. If the preferred model is retired (404) or the
 * next one stays overloaded after retries, the service falls through to the
 * next model and remembers whichever worked for the rest of the process.
 */
const FALLBACK_MODELS: readonly string[] = [
  "gemini-3.5-flash-lite",
  "gemini-flash-lite-latest",
];

/** Ordered list of distinct models to try for a generation request. */
export const GEMINI_MODELS: readonly string[] = [
  PREFERRED_MODEL,
  ...FALLBACK_MODELS.filter((model) => model !== PREFERRED_MODEL),
];

const REQUEST_TIMEOUT_MS = 55_000;
const MAX_ATTEMPTS_PER_MODEL = 3;
const RETRY_DELAY_MS = 600;

/** Model that most recently answered successfully (cached per process). */
let workingModel: string | null = null;

/** Error carrying one of the failure codes the UI already knows how to phrase. */
export class GeminiServiceError extends Error {
  constructor(
    public readonly code: AiErrorCode,
    message: string,
  ) {
    super(message);
    this.name = "GeminiServiceError";
  }
}

/**
 * Extra output rules appended to the embedded reference system prompt so the
 * model answers with the strict JSON object our schema (and the UI) expects.
 */
const OUTPUT_CONTRACT = `
تعليمات الإخراج الإلزامية (JSON):
- أعد كائن JSON صالحًا فقط، دون أي نص قبله أو بعده، وبالحقول الثمانية التالية حصرًا:
  "shortPrompt": برومبت مختصر.
  "mediumPrompt": برومبت متوسط.
  "advancedPrompt": برومبت متقدم.
  "chatgptVersion": نسخة مناسبة لـ ChatGPT.
  "claudeVersion": نسخة مناسبة لـ Claude.
  "geminiVersion": نسخة مناسبة لـ Gemini.
  "bestFinalPrompt": أفضل صيغة نهائية قابلة للنسخ.
  "clarifyingQuestions": مصفوفة نصية من 3 إلى 5 أسئلة توضيحية قصيرة يجب أن يطرحها الذكاء الاصطناعي قبل التنفيذ.
- يجب أن تكون جميع النصوص مكتوبة بلغة الفكرة التي قدّمها المستخدم: العربية إن كانت الفكرة بالعربية، والإنجليزية إن كانت بالإنجليزية.
- اجعل كل قيمة جاهزة للنسخ واللصق كما هي، دون عناوين أو شرح إضافي حولها.
- لا تكرر الصياغة نفسها بين النسخ؛ اجعل كل نسخة مناسبة لمستواها أو للأداة المذكورة، وراعِ دائمًا الأداة المستهدفة والنتيجة المطلوبة والجمهور والنبرة والقيود.
- اجعل كل عنصر في "clarifyingQuestions" جملة استفهامية قصيرة ومستقلة دون ترقيم.
`.trim();

const BLOCKED_FINISH_REASONS = new Set([
  "SAFETY",
  "PROHIBITED_CONTENT",
  "RECITATION",
  "BLOCKLIST",
  "SPII",
  "IMAGE_SAFETY",
]);

function endpointFor(model: string): string {
  return `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`;
}

function stripCodeFence(text: string): string {
  return text
    .replace(/^```(?:json)?\s*/i, "")
    .replace(/\s*```$/i, "")
    .trim();
}

async function readJsonSafely(response: Response): Promise<unknown> {
  try {
    return await response.json();
  } catch {
    return null;
  }
}

/** Waits before a retry, resolving early if the request is aborted meanwhile. */
function waitBeforeRetry(ms: number, signal: AbortSignal): Promise<void> {
  return new Promise((resolve) => {
    if (signal.aborted) {
      resolve();
      return;
    }
    const onAbort = () => {
      clearTimeout(timer);
      resolve();
    };
    const timer = setTimeout(() => {
      signal.removeEventListener("abort", onAbort);
      resolve();
    }, ms);
    signal.addEventListener("abort", onAbort, { once: true });
  });
}

function mapHttpError(status: number, body: unknown): GeminiServiceError {
  const error = (body as { error?: { message?: unknown; status?: unknown } } | null)
    ?.error;
  const apiMessage = typeof error?.message === "string" ? error.message : "";
  const apiStatus = typeof error?.status === "string" ? error.status : "";
  const haystack = `${apiStatus} ${apiMessage}`.toLowerCase();

  if (status === 429 || haystack.includes("resource_exhausted")) {
    return new GeminiServiceError(
      "rate_limited",
      "Gemini rate limit or quota reached.",
    );
  }
  if (
    status === 401 ||
    status === 403 ||
    haystack.includes("api key") ||
    haystack.includes("api_key")
  ) {
    return new GeminiServiceError("invalid_key", "Gemini rejected the API key.");
  }
  if (status === 404) {
    // Usually the configured model is retired for this key/account.
    return new GeminiServiceError(
      "server",
      "The configured Gemini model is not available for this key.",
    );
  }
  if (status >= 500) {
    return new GeminiServiceError("server", "Gemini is temporarily unavailable.");
  }
  return new GeminiServiceError(
    "unknown",
    `Gemini request failed with status ${status}.`,
  );
}

/** Marks a 404 from the *preferred* model as retryable with the fallback model. */
class ModelUnavailableError extends Error {
  constructor() {
    super("Model unavailable");
    this.name = "ModelUnavailableError";
  }
}

async function callModel(
  model: string,
  apiKey: string,
  requestBody: string,
  signal: AbortSignal,
): Promise<unknown> {
  for (let attempt = 1; attempt <= MAX_ATTEMPTS_PER_MODEL; attempt += 1) {
    let candidate: Response;
    try {
      candidate = await fetch(endpointFor(model), {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          // Header auth keeps the key out of the URL and out of server access logs.
          "x-goog-api-key": apiKey,
        },
        body: requestBody,
        signal,
        cache: "no-store",
      });
    } catch {
      if (signal.aborted) {
        throw new GeminiServiceError("timeout", "Gemini did not respond in time.");
      }
      if (attempt < MAX_ATTEMPTS_PER_MODEL) {
        await waitBeforeRetry(RETRY_DELAY_MS * attempt, signal);
        continue;
      }
      throw new GeminiServiceError("network", "Could not reach Gemini.");
    }

    if (candidate.ok) {
      return readJsonSafely(candidate);
    }

    const errorBody = await readJsonSafely(candidate);
    if (candidate.status === 404) throw new ModelUnavailableError();

    const mapped = mapHttpError(candidate.status, errorBody);
    // Transient upstream failures (5xx) are retried with a growing pause;
    // 4xx are final.
    if (mapped.code === "server" && attempt < MAX_ATTEMPTS_PER_MODEL) {
      await waitBeforeRetry(RETRY_DELAY_MS * attempt, signal);
      continue;
    }
    throw mapped;
  }
  throw new GeminiServiceError("server", "Gemini is temporarily unavailable.");
}

export interface GeminiGenerationResult {
  result: GeneratedPromptSet;
  model: string;
}

/**
 * Calls Gemini with the embedded system prompt and a strict JSON response
 * schema, then maps the result to a `GeneratedPromptSet`. Tries the preferred
 * model first and falls back once if it is retired for this API key.
 */
export async function generatePromptSetWithGemini(
  input: PromptInput,
  apiKey: string,
  externalSignal?: AbortSignal,
): Promise<GeminiGenerationResult> {
  const systemPrompt = buildSystemPrompt(input);

  const requestBody = JSON.stringify({
    systemInstruction: {
      parts: [{ text: `${systemPrompt}\n\n${OUTPUT_CONTRACT}` }],
    },
    contents: [
      {
        role: "user",
        parts: [
          {
            text: `نفّذ التعليمات السابقة الآن، وأنشئ البرومبتات الثمانية للفكرة التالية:\n${input.idea}`,
          },
        ],
      },
    ],
    generationConfig: {
      temperature: 0.8,
      topP: 0.95,
      maxOutputTokens: 16384,
      responseMimeType: "application/json",
      responseSchema: GEMINI_RESPONSE_SCHEMA,
      // A small thinking budget keeps latency predictable while still
      // letting the model plan the eight sections.
      thinkingConfig: { thinkingBudget: 1024 },
    },
  });

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);
  const forwardAbort = () => controller.abort();
  if (externalSignal) {
    if (externalSignal.aborted) controller.abort();
    else externalSignal.addEventListener("abort", forwardAbort, { once: true });
  }

  // Start with the model that last worked (if any), then the configured order.
  const orderedModels = workingModel
    ? [workingModel, ...GEMINI_MODELS.filter((model) => model !== workingModel)]
    : [...GEMINI_MODELS];

  let data: unknown = null;
  let usedModel: string | null = null;
  let lastError: GeminiServiceError | null = null;
  try {
    for (const model of orderedModels) {
      try {
        data = await callModel(model, apiKey, requestBody, controller.signal);
        usedModel = model;
        break;
      } catch (error) {
        // 404 (retired model) or exhausted 5xx retries: try the next model.
        if (error instanceof ModelUnavailableError) continue;
        if (error instanceof GeminiServiceError && error.code === "server") {
          lastError = error;
          continue;
        }
        throw error;
      }
    }
  } finally {
    clearTimeout(timeout);
    externalSignal?.removeEventListener("abort", forwardAbort);
  }

  if (!data || !usedModel) {
    throw (
      lastError ??
      new GeminiServiceError(
        "server",
        "No configured Gemini model is available for this key.",
      )
    );
  }
  workingModel = usedModel;

  const candidate = (
    data as {
      candidates?: Array<{
        finishReason?: unknown;
        content?: { parts?: Array<{ text?: unknown; thought?: unknown }> };
      }>;
      promptFeedback?: { blockReason?: unknown };
    } | null
  )?.candidates?.[0];
  const finishReason =
    typeof candidate?.finishReason === "string" ? candidate.finishReason : "";
  const blockReason = (data as { promptFeedback?: { blockReason?: unknown } } | null)
    ?.promptFeedback?.blockReason;

  if (
    (typeof blockReason === "string" && blockReason.length > 0) ||
    BLOCKED_FINISH_REASONS.has(finishReason)
  ) {
    throw new GeminiServiceError(
      "blocked",
      "Gemini declined to answer this request.",
    );
  }

  const parts = Array.isArray(candidate?.content?.parts)
    ? candidate.content.parts
    : [];
  const text = parts
    .filter((part) => part && part.thought !== true && typeof part.text === "string")
    .map((part) => part.text as string)
    .join("")
    .trim();

  if (!text) {
    throw new GeminiServiceError("bad_response", "Gemini returned an empty response.");
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(stripCodeFence(text));
  } catch {
    throw new GeminiServiceError("bad_response", "Gemini returned invalid JSON.");
  }

  const output = parseAiPromptOutput(parsed);
  if (!output) {
    throw new GeminiServiceError(
      "bad_response",
      "Gemini's JSON did not match the prompt schema.",
    );
  }

  return { result: buildPromptSetFromAi(output, input), model: usedModel };
}

import {
  AI_ERROR_CODES,
  type AiErrorCode,
  type GeneratedPromptSet,
  type PromptInput,
} from "@/types/prompt";

/**
 * Browser-side AI service. Only the six brief fields are sent to our own
 * `/api/generate` route; the Gemini API key lives on the server and never
 * reaches the browser.
 */

export class AiGenerationError extends Error {
  constructor(public readonly code: AiErrorCode) {
    super(code);
    this.name = "AiGenerationError";
  }
}

const CLIENT_TIMEOUT_MS = 75_000;

function isAiErrorCode(value: unknown): value is AiErrorCode {
  return (
    typeof value === "string" && (AI_ERROR_CODES as readonly string[]).includes(value)
  );
}

function isGeneratedPromptSet(value: unknown): value is GeneratedPromptSet {
  if (!value || typeof value !== "object") return false;
  const candidate = value as Partial<GeneratedPromptSet>;
  return (
    typeof candidate.id === "string" &&
    typeof candidate.createdAt === "number" &&
    (candidate.language === "ar" || candidate.language === "en") &&
    Array.isArray(candidate.sections) &&
    candidate.sections.length === 8 &&
    typeof candidate.systemPrompt === "string" &&
    Boolean(candidate.input)
  );
}

/**
 * Requests a fresh 8-part prompt set from `/api/generate`.
 * Throws `AiGenerationError` with a localized-able code on any failure.
 */
export async function requestPromptSet(
  input: PromptInput,
): Promise<GeneratedPromptSet> {
  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), CLIENT_TIMEOUT_MS);

  let response: Response;
  try {
    response = await fetch("/api/generate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ input }),
      signal: controller.signal,
      cache: "no-store",
    });
  } catch {
    throw new AiGenerationError(controller.signal.aborted ? "timeout" : "network");
  } finally {
    window.clearTimeout(timer);
  }

  let payload: unknown = null;
  try {
    payload = await response.json();
  } catch {
    payload = null;
  }

  if (!response.ok) {
    const code = (payload as { error?: { code?: unknown } } | null)?.error?.code;
    if (isAiErrorCode(code)) throw new AiGenerationError(code);
    throw new AiGenerationError(response.status === 429 ? "rate_limited" : "server");
  }

  const result = (payload as { ok?: unknown; result?: unknown } | null)?.result;
  if (
    !payload ||
    typeof payload !== "object" ||
    (payload as { ok?: unknown }).ok !== true ||
    !isGeneratedPromptSet(result)
  ) {
    throw new AiGenerationError("bad_response");
  }

  return result;
}

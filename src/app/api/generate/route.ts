import { GeminiServiceError, generatePromptSetWithGemini } from "@/lib/ai/gemini";
import { parsePromptInput } from "@/lib/ai/promptOutput";
import type { AiErrorCode } from "@/types/prompt";

/**
 * POST /api/generate — server-side bridge between the browser and Gemini.
 *
 * The request carries only the six brief fields. The Gemini API key is read
 * exclusively from `process.env.GEMINI_API_KEY` on the server: it is never
 * accepted from the client, never logged, never echoed back and never sent to
 * the browser. Responses only ever contain a coarse error code, never the
 * upstream message.
 */

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const HTTP_STATUS_BY_CODE: Record<AiErrorCode, number> = {
  missing_key: 500,
  invalid_key: 500,
  rate_limited: 429,
  timeout: 504,
  blocked: 422,
  network: 502,
  bad_response: 502,
  server: 500,
  unknown: 500,
};

const NO_STORE = { "Cache-Control": "no-store" };

function errorResponse(
  code: AiErrorCode,
  status: number = HTTP_STATUS_BY_CODE[code],
): Response {
  return Response.json(
    { ok: false, error: { code } },
    { status, headers: NO_STORE },
  );
}

/** Supports both `AIza…` legacy keys and newer `AQ.…` AI Studio keys. */
function looksLikeApiKey(value: string): boolean {
  return value.length >= 20 && value.length <= 300 && /^[\x21-\x7e]+$/.test(value);
}

export async function POST(request: Request): Promise<Response> {
  let payload: unknown;
  try {
    payload = await request.json();
  } catch {
    return errorResponse("unknown", 400);
  }

  const input = parsePromptInput(
    payload && typeof payload === "object"
      ? (payload as { input?: unknown }).input
      : null,
  );
  if (!input) return errorResponse("unknown", 400);

  // Server-side key only; any header sent by the browser is ignored. A missing
  // or malformed env var is a server configuration problem: log it server-side
  // and return a plain generic error, never details about the key.
  const apiKey = process.env.GEMINI_API_KEY?.trim() ?? "";
  if (!apiKey || !looksLikeApiKey(apiKey)) {
    console.error("[api/generate] GEMINI_API_KEY is missing or malformed.");
    return errorResponse("server");
  }

  try {
    const { result, model } = await generatePromptSetWithGemini(
      input,
      apiKey,
      request.signal,
    );
    return Response.json(
      { ok: true, model, result },
      { headers: NO_STORE },
    );
  } catch (error) {
    if (error instanceof GeminiServiceError) {
      console.error(`[api/generate] Gemini call failed (${error.code}): ${error.message}`);
      // Key/config problems stay internal: clients only ever see a generic
      // server error so the browser never learns anything about the key.
      const code: AiErrorCode =
        error.code === "missing_key" || error.code === "invalid_key"
          ? "server"
          : error.code;
      return errorResponse(code);
    }
    console.error("[api/generate] Unexpected failure while generating prompts.");
    return errorResponse("unknown");
  }
}

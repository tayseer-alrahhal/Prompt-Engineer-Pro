import {
  OUTPUT_TYPE_IDS,
  SECTION_IDS,
  TOOL_IDS,
  TONE_IDS,
  type GeneratedPromptSet,
  type GeneratedSection,
  type OutputTypeId,
  type PromptInput,
  type SectionId,
  type ToneId,
  type ToolId,
} from "@/types/prompt";
import { detectLanguage } from "@/lib/engine";
import { buildSystemPrompt } from "@/lib/engine/systemPrompt";
import { createId } from "@/lib/engine/helpers";
import { getLexicon } from "@/lib/engine/lexicon";

/**
 * Structured output contract shared by the Gemini service, the API route and
 * the client. Gemini is asked for exactly these eight keys.
 */
export interface AiPromptOutput {
  shortPrompt: string;
  mediumPrompt: string;
  advancedPrompt: string;
  chatgptVersion: string;
  claudeVersion: string;
  geminiVersion: string;
  bestFinalPrompt: string;
  clarifyingQuestions: string[];
}

export const AI_PROMPT_KEYS = [
  "shortPrompt",
  "mediumPrompt",
  "advancedPrompt",
  "chatgptVersion",
  "claudeVersion",
  "geminiVersion",
  "bestFinalPrompt",
  "clarifyingQuestions",
] as const satisfies readonly (keyof AiPromptOutput)[];

/** Gemini `responseSchema` (OpenAPI-subset dialect: uppercase TYPE names). */
export const GEMINI_RESPONSE_SCHEMA = {
  type: "OBJECT",
  properties: {
    shortPrompt: { type: "STRING" },
    mediumPrompt: { type: "STRING" },
    advancedPrompt: { type: "STRING" },
    chatgptVersion: { type: "STRING" },
    claudeVersion: { type: "STRING" },
    geminiVersion: { type: "STRING" },
    bestFinalPrompt: { type: "STRING" },
    clarifyingQuestions: {
      type: "ARRAY",
      items: { type: "STRING" },
    },
  },
  required: [...AI_PROMPT_KEYS],
} as const;

function isOneOf<T extends string>(values: readonly T[], raw: unknown): raw is T {
  return typeof raw === "string" && (values as readonly string[]).includes(raw);
}

/** Validates and trims the request payload before it reaches Gemini. */
export function parsePromptInput(raw: unknown): PromptInput | null {
  if (!raw || typeof raw !== "object") return null;
  const value = raw as Record<string, unknown>;

  const idea = typeof value.idea === "string" ? value.idea.trim() : "";
  if (idea.length < 3 || idea.length > 1200) return null;
  if (!isOneOf<ToolId>(TOOL_IDS, value.tool)) return null;
  if (!isOneOf<OutputTypeId>(OUTPUT_TYPE_IDS, value.outputType)) return null;
  if (!isOneOf<ToneId>(TONE_IDS, value.tone)) return null;

  const audience =
    typeof value.audience === "string" ? value.audience.trim().slice(0, 160) : "";
  const constraints =
    typeof value.constraints === "string"
      ? value.constraints.trim().slice(0, 500)
      : "";

  return {
    idea,
    tool: value.tool,
    outputType: value.outputType,
    audience,
    tone: value.tone,
    constraints,
  };
}

/**
 * Validates the JSON Gemini returned against the strict eight-key schema.
 * Returns `null` when anything is missing, empty or of the wrong type.
 */
export function parseAiPromptOutput(raw: unknown): AiPromptOutput | null {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return null;
  const value = raw as Record<string, unknown>;

  const text = (key: keyof AiPromptOutput): string | null => {
    const field = value[key];
    if (typeof field !== "string") return null;
    const trimmed = field.trim();
    return trimmed.length > 0 ? trimmed : null;
  };

  const shortPrompt = text("shortPrompt");
  const mediumPrompt = text("mediumPrompt");
  const advancedPrompt = text("advancedPrompt");
  const chatgptVersion = text("chatgptVersion");
  const claudeVersion = text("claudeVersion");
  const geminiVersion = text("geminiVersion");
  const bestFinalPrompt = text("bestFinalPrompt");
  if (
    !shortPrompt ||
    !mediumPrompt ||
    !advancedPrompt ||
    !chatgptVersion ||
    !claudeVersion ||
    !geminiVersion ||
    !bestFinalPrompt
  ) {
    return null;
  }

  const rawQuestions = value.clarifyingQuestions;
  if (!Array.isArray(rawQuestions)) return null;
  const clarifyingQuestions = rawQuestions
    .filter((item): item is string => typeof item === "string")
    .map((item) => item.trim())
    .filter((item) => item.length > 0)
    .slice(0, 8);
  if (clarifyingQuestions.length === 0) return null;

  return {
    shortPrompt,
    mediumPrompt,
    advancedPrompt,
    chatgptVersion,
    claudeVersion,
    geminiVersion,
    bestFinalPrompt,
    clarifyingQuestions,
  };
}

/** Turns the questions array into a clean numbered list without double numbering. */
export function formatClarifyingQuestions(questions: string[]): string {
  return questions
    .map((question, index) =>
      /^(\d+[.)\-:]|[-•*])\s*/.test(question) ? question : `${index + 1}. ${question}`,
    )
    .join("\n");
}

/** Wraps Gemini's structured output in the same domain shape the UI already uses. */
export function buildPromptSetFromAi(
  output: AiPromptOutput,
  input: PromptInput,
): GeneratedPromptSet {
  const cleaned: PromptInput = {
    ...input,
    idea: input.idea.trim(),
    audience: input.audience.trim(),
    constraints: input.constraints.trim(),
  };
  const language = detectLanguage(cleaned.idea);
  const lex = getLexicon(language);
  const toolLabel = lex.toolLabels[cleaned.tool];

  const contentBySection: Record<SectionId, string> = {
    short: output.shortPrompt,
    medium: output.mediumPrompt,
    advanced: output.advancedPrompt,
    chatgpt: output.chatgptVersion,
    claude: output.claudeVersion,
    gemini: output.geminiVersion,
    final: output.bestFinalPrompt,
    questions: formatClarifyingQuestions(output.clarifyingQuestions),
  };

  const sections: GeneratedSection[] = SECTION_IDS.map((id) => ({
    id,
    title: lex.sectionTitles[id],
    hint: id === "final" ? lex.finalHint(toolLabel) : lex.sectionHints[id],
    content: contentBySection[id].trim(),
  }));

  return {
    id: createId("run"),
    createdAt: Date.now(),
    language,
    input: cleaned,
    sections,
    systemPrompt: buildSystemPrompt(cleaned),
  };
}

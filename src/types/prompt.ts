/**
 * Shared domain types for Prompt Engineer Pro.
 * Everything that crosses the boundary between the engine, the storage
 * service and the UI is described here.
 */

export type Language = "en" | "ar";

export type Theme = "light" | "dark";

export const TOOL_IDS = [
  "chatgpt",
  "claude",
  "gemini",
  "notebooklm",
  "image",
  "other",
] as const;
export type ToolId = (typeof TOOL_IDS)[number];

export const OUTPUT_TYPE_IDS = [
  "text",
  "plan",
  "table",
  "analysis",
  "image",
  "script",
  "research",
  "ad",
  "content",
] as const;
export type OutputTypeId = (typeof OUTPUT_TYPE_IDS)[number];

export const TONE_IDS = [
  "professional",
  "simple",
  "luxurious",
  "educational",
  "direct",
  "creative",
] as const;
export type ToneId = (typeof TONE_IDS)[number];

/** The eight parts produced for every generated prompt set. */
export const SECTION_IDS = [
  "short",
  "medium",
  "advanced",
  "chatgpt",
  "claude",
  "gemini",
  "final",
  "questions",
] as const;
export type SectionId = (typeof SECTION_IDS)[number];

/** Raw form values collected from the user. */
export interface PromptInput {
  idea: string;
  tool: ToolId;
  outputType: OutputTypeId;
  audience: string;
  tone: ToneId;
  constraints: string;
}

/** A single generated prompt section. */
export interface GeneratedSection {
  id: SectionId;
  title: string;
  hint: string;
  content: string;
}

/** The complete 8-part result of one generation run. */
export interface GeneratedPromptSet {
  id: string;
  createdAt: number;
  language: Language;
  input: PromptInput;
  sections: GeneratedSection[];
  /** The reference system prompt with this brief's six inputs filled in. */
  systemPrompt: string;
}

/** A copy of one generated section stored inside a saved item. */
export interface SavedSection {
  id: SectionId;
  title: string;
  content: string;
}

/** An item in the user's vault: either one prompt or a full 8-part session. */
export interface SavedPrompt {
  id: string;
  title: string;
  notes: string;
  favorite: boolean;
  createdAt: number;
  updatedAt: number;
  /** Snapshot of the brief so filters keep working after reloads. */
  tool: ToolId;
  outputType: OutputTypeId;
  tone: ToneId;
  idea: string;
  language: Language;
  kind: "single" | "session";
  sections: SavedSection[];
  /** Filled reference system prompt captured when the item was generated. */
  systemPrompt?: string;
  /** Links a saved item back to the generation run it came from. */
  sourceResultId: string;
  sourceSectionId?: SectionId;
}

export interface UserProfile {
  name: string;
  joinedAt: number;
}

export interface AppSettings {
  theme: Theme;
  language: Language;
}

/** Patch accepted by the storage service when editing a saved prompt. */
export interface SavedPromptPatch {
  title?: string;
  notes?: string;
  favorite?: boolean;
}

/** Failure categories the generation API can report to the UI. */
export const AI_ERROR_CODES = [
  "missing_key",
  "invalid_key",
  "rate_limited",
  "timeout",
  "blocked",
  "network",
  "bad_response",
  "server",
  "unknown",
] as const;
export type AiErrorCode = (typeof AI_ERROR_CODES)[number];

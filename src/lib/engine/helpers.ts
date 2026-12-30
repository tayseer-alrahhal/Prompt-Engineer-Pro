import type { PromptInput } from "@/types/prompt";
import type { EngineLexicon } from "./lexicon";

/** Collapses all whitespace (including newlines) into single spaces. */
export function oneLine(text: string): string {
  return text.replace(/\s+/g, " ").trim();
}

/** Trims and removes trailing sentence punctuation so we can re-punctuate cleanly. */
export function stripEnd(text: string): string {
  return text.trim().replace(/[\s.,;:،؛]+$/u, "");
}

/** Makes sure a string ends with a period (keeps existing ? ! ؟ …). */
export function endWithPeriod(text: string): string {
  const clean = text.trim();
  if (!clean) return clean;
  return /[.!?؟…]$/u.test(clean) ? clean : `${clean}.`;
}

/** Uppercases the first letter (safe for non-Latin scripts). */
export function upperFirst(text: string): string {
  if (!text) return text;
  return text.charAt(0).toUpperCase() + text.slice(1);
}

/** Fills optional fields with thoughtful defaults. */
export function normalizeInput(
  input: PromptInput,
  lex: EngineLexicon,
): PromptInput {
  return {
    ...input,
    idea: input.idea.trim(),
    audience: input.audience.trim() || lex.defaultAudience,
    constraints: input.constraints.trim() || lex.noConstraints,
  };
}

/** Short, single-line summary of an idea, safe for titles. */
export function summarizeIdea(idea: string, maxLength = 78): string {
  const clean = oneLine(idea);
  if (clean.length <= maxLength) return clean;
  return `${clean.slice(0, maxLength - 1).trimEnd()}…`;
}

/** Collision-resistant id that also works outside secure contexts. */
export function createId(prefix = "id"): string {
  const random =
    typeof crypto !== "undefined" && "randomUUID" in crypto
      ? crypto.randomUUID()
      : `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
  return `${prefix}_${random}`;
}

/** Splits an idea into a short title and the rest (used for nicer prompt openings). */
export function firstSentence(text: string): string {
  const clean = oneLine(text);
  const match = clean.match(/^(.{20,120}?[.!?؟])\s/u);
  return match ? match[1] : clean;
}

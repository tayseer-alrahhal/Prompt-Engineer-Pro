import {
  SECTION_IDS,
  type GeneratedPromptSet,
  type GeneratedSection,
  type Language,
  type PromptInput,
  type SectionId,
} from "@/types/prompt";
import { buildArabicSections } from "./builders.ar";
import { buildEnglishSections } from "./builders.en";
import { createId, summarizeIdea } from "./helpers";
import { getLexicon } from "./lexicon";
import { buildSystemPrompt } from "./systemPrompt";

export {
  SYSTEM_PROMPT_TEMPLATE,
  REFERENCE_SYSTEM_PROMPT,
  buildSystemPrompt,
} from "./systemPrompt";
export { summarizeIdea, createId } from "./helpers";
export { EXAMPLES } from "./examples";
export type { ExampleBrief } from "./examples";

/** Arabic script detection decides the output language of a prompt set. */
export function detectLanguage(text: string): Language {
  return /[\u0600-\u06FF]/.test(text) ? "ar" : "en";
}

export function countWords(text: string): number {
  const trimmed = text.trim();
  return trimmed ? trimmed.split(/\s+/u).length : 0;
}

/**
 * Local executor of the embedded system prompt.
 *
 * Pure and synchronous: the same brief always produces the same 8 sections.
 * Live generations go through Google Gemini (`/api/generate` → `lib/ai/gemini`);
 * this deterministic engine is kept as an offline fallback and is used only to
 * build the first-run sample session in `lib/seed.ts`.
 */
export function generatePromptSet(input: PromptInput): GeneratedPromptSet {
  const cleaned: PromptInput = { ...input, idea: input.idea.trim() };
  const language = detectLanguage(cleaned.idea);
  const lex = getLexicon(language);
  const contents =
    language === "ar"
      ? buildArabicSections(cleaned)
      : buildEnglishSections(cleaned);
  const toolLabel = lex.toolLabels[cleaned.tool];

  const sections: GeneratedSection[] = SECTION_IDS.map((id) => ({
    id,
    title: lex.sectionTitles[id],
    hint: id === "final" ? lex.finalHint(toolLabel) : lex.sectionHints[id],
    content: contents[id].trim(),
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

/** Localised display title for a saved item (single section or full session). */
export function buildSavedTitle(
  language: Language,
  idea: string,
  sectionTitle?: string,
): string {
  const summary = summarizeIdea(idea, sectionTitle ? 56 : 80);
  return sectionTitle ? `${sectionTitle} — ${summary}` : summary;
}

/** Convenience lookup used by the dashboard. */
export function getSection(
  set: GeneratedPromptSet,
  id: SectionId,
): GeneratedSection {
  return set.sections.find((section) => section.id === id) ?? set.sections[0];
}

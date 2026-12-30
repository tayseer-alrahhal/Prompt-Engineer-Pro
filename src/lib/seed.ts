import type { SavedPrompt } from "@/types/prompt";
import {
  EXAMPLES,
  buildSavedTitle,
  createId,
  generatePromptSet,
} from "./engine";

/**
 * First-run sample so the vault never looks empty.
 * It is a real engine output (the default 8-part Arabic session) rather than
 * hard-coded placeholder text, and it is only seeded when the prompts key is
 * missing — deleting every prompt afterwards keeps the library empty.
 */
export function createSeedLibrary(): SavedPrompt[] {
  const sampleInput = EXAMPLES.ar[0].input;
  const set = generatePromptSet(sampleInput);
  const now = Date.now();

  return [
    {
      id: "sample-coffee-launch",
      title: buildSavedTitle(set.language, sampleInput.idea),
      notes:
        "جلسة تجريبية — خطة إطلاق كاملة من ثمانية أجزاء. جرّب تحميل الملخص نفسه في المولّد لترى كيف تتغيّر كل نسخة بحسب الأداة والنبرة والقيود.",
      favorite: true,
      createdAt: now - 26 * 60 * 60 * 1000,
      updatedAt: now - 26 * 60 * 60 * 1000,
      tool: sampleInput.tool,
      outputType: sampleInput.outputType,
      tone: sampleInput.tone,
      idea: sampleInput.idea,
      language: set.language,
      kind: "session",
      sections: set.sections.map((section) => ({
        id: section.id,
        title: section.title,
        content: section.content,
      })),
      systemPrompt: set.systemPrompt,
      sourceResultId: set.id,
    },
  ];
}

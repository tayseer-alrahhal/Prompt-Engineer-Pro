import type { PromptInput } from "@/types/prompt";
import { getLexicon } from "./lexicon";

/**
 * The embedded reference system prompt that defines what Prompt Engineer Pro
 * produces. It is used verbatim (with the six placeholders filled in order)
 * by `buildSystemPrompt`, and the local template engine (`generatePromptSet`)
 * is a deterministic executor of these eight instructions, so the app works
 * with zero setup. The same filled prompt is stored with every generated run
 * and every saved item so a real LLM API can be dropped in later.
 */
export const REFERENCE_SYSTEM_PROMPT = `تصرف كمهندس برومبتات عالمي متخصص في بناء أوامر عالية الجودة للذكاء الاصطناعي.
أريدك أن تحول فكرتي أو طلبي التالي إلى برومبت احترافي:
- الفكرة أو الطلب: [مدخل المستخدم]
- الأداة التي سأستخدمها: [مدخل المستخدم]
- النتيجة المطلوبة: [مدخل المستخدم]
- الجمهور المستهدف: [مدخل المستخدم]
- النبرة المطلوبة: [مدخل المستخدم]
- القيود: [مدخل المستخدم]

أريد منك إنشاء:
1. برومبت مختصر.
2. برومبت متوسط.
3. برومبت متقدم.
4. نسخة مناسبة لـ ChatGPT.
5. نسخة مناسبة لـ Claude.
6. نسخة مناسبة لـ Gemini.
7. أفضل صيغة نهائية قابلة للنسخ.
8. أسئلة يجب أن يطرحها الذكاء الاصطناعي قبل التنفيذ.`;

/** Backwards-compatible alias used across the codebase. */
export const SYSTEM_PROMPT_TEMPLATE = REFERENCE_SYSTEM_PROMPT;

/**
 * Fills the six `[مدخل المستخدم]` placeholders, in order, with the user's
 * brief. Labels are always taken from the Arabic lexicon because the
 * reference prompt itself is Arabic.
 */
export function buildSystemPrompt(input: PromptInput): string {
  const lex = getLexicon("ar");
  const idea = input.idea.trim() || "—";
  const audience = input.audience.trim() || "جمهور عام";
  const constraints = input.constraints.trim() || "لا توجد قيود إضافية";

  const values = [
    idea,
    lex.toolLabels[input.tool] ?? input.tool,
    lex.outputLabels[input.outputType] ?? input.outputType,
    audience,
    lex.toneLabels[input.tone] ?? input.tone,
    constraints,
  ];

  let index = 0;
  return REFERENCE_SYSTEM_PROMPT.replace(/\[مدخل المستخدم\]/g, () => values[index++] ?? "");
}

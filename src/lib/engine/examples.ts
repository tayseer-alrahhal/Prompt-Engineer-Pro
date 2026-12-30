import type { Language, PromptInput } from "@/types/prompt";

export interface ExampleBrief {
  /** Short chip label shown above the idea field. */
  label: string;
  input: PromptInput;
}

/**
 * Realistic, complete briefs that fill the whole form in one click.
 * They are written in the same language as the interface that shows them.
 */
export const EXAMPLES: Record<Language, ExampleBrief[]> = {
  en: [
    {
      label: "Coffee launch plan",
      input: {
        idea: "Create a 30-day Instagram launch plan for a specialty coffee roastery releasing a single-origin Ethiopian blend.",
        tool: "chatgpt",
        outputType: "plan",
        audience: "Coffee lovers aged 25–40 who follow specialty cafés",
        tone: "professional",
        constraints:
          "No generic stock phrases; include a weekly posting cadence, 5 reel ideas, and one success metric per week.",
      },
    },
    {
      label: "Explain compound interest",
      input: {
        idea: "Explain how compound interest works and why starting to invest early matters.",
        tool: "gemini",
        outputType: "text",
        audience: "First-time investors in their twenties",
        tone: "simple",
        constraints:
          "Use one everyday analogy, avoid jargon, and keep it under 400 words.",
      },
    },
    {
      label: "Skincare hero image",
      input: {
        idea: "Create a hero image for a minimalist skincare brand's new hydrating serum.",
        tool: "image",
        outputType: "image",
        audience: "Premium skincare shoppers who value clean, calm design",
        tone: "luxurious",
        constraints:
          "No text or logos in the image, soft natural light, pastel palette, plenty of negative space.",
      },
    },
  ],
  ar: [
    {
      label: "خطة إطلاق قهوة",
      input: {
        idea: "أعدّ خطة محتوى لمدة 30 يومًا على إنستغرام لمحمصة قهوة مختصة تطلق خلطة إثيوبية جديدة أحادية المصدر.",
        tool: "chatgpt",
        outputType: "plan",
        audience: "عشاق القهوة المختصة من عمر 25 إلى 40 سنة",
        tone: "professional",
        constraints:
          "تجنّب العبارات العامة، وأضف جدول نشر أسبوعيًا و5 أفكار ريلز ومؤشر نجاح واحدًا لكل أسبوع.",
      },
    },
    {
      label: "اشرح الذكاء الاصطناعي",
      input: {
        idea: "اشرح كيف يعمل الذكاء الاصطناعي التوليدي وكيف يستخدمه الطلاب في البحث الجامعي.",
        tool: "gemini",
        outputType: "text",
        audience: "طلاب جامعيون في سنتهم الأولى",
        tone: "simple",
        constraints:
          "استخدم مثالًا من الحياة اليومية، وتجنّب المصطلحات المعقدة، ولا يتجاوز النص 400 كلمة.",
      },
    },
    {
      label: "صورة منتج فاخر",
      input: {
        idea: "صمّم صورة رئيسية لعلامة عناية بالبشرة بسيطة تطلق سيروم ترطيب جديدًا.",
        tool: "image",
        outputType: "image",
        audience: "مشترون يبحثون عن منتجات عناية فاخرة بتصميم هادئ ونظيف",
        tone: "luxurious",
        constraints:
          "بدون نصوص أو شعارات داخل الصورة، إضاءة طبيعية ناعمة، ألوان باستيل، ومساحات فارغة واسعة.",
      },
    },
  ],
};

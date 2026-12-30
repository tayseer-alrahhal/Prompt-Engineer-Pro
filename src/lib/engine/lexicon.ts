import type {
  OutputTypeId,
  PromptInput,
  SectionId,
  ToneId,
  ToolId,
} from "@/types/prompt";

/**
 * Every piece of language-dependent wording the local prompt engine needs.
 * Keeping it in one typed object makes adding a new language a matter of
 * implementing this interface once (plus the two builders).
 */
export interface EngineLexicon {
  lang: "en" | "ar";
  defaultAudience: string;
  noConstraints: string;
  toolLabels: Record<ToolId, string>;
  outputLabels: Record<OutputTypeId, string>;
  toneLabels: Record<ToneId, string>;
  /** Professional persona used for the given deliverable. */
  roles: Record<OutputTypeId, string>;
  /** Descriptive tone phrase, e.g. "polished, confident, and precise". */
  toneDesc: Record<ToneId, string>;
  /** Noun phrase describing the deliverable. */
  outputSpec: Record<OutputTypeId, string>;
  /** Formatting advice for the selected target tool. */
  formatHint: Record<ToolId, string>;
  /** Visual style descriptor used by the image blueprint. */
  imageStyle: Record<ToneId, string>;
  sectionTitles: Record<SectionId, string>;
  sectionHints: Record<Exclude<SectionId, "final">, string>;
  finalHint: (toolLabel: string) => string;
  outputQuestions: Record<OutputTypeId, string>;
  toolQuestions: Record<ToolId, string>;
  questionsIntro: string;
  /** Localised labels used in exports. */
  exportLabels: {
    library: string;
    exportedAt: string;
    title: string;
    tool: string;
    outputType: string;
    tone: string;
    audience: string;
    constraints: string;
    notes: string;
    kind: string;
    kindSession: string;
    kindSingle: string;
    savedAt: string;
    total: string;
    favorite: string;
    yes: string;
    no: string;
  };
}

export const EN_LEXICON: EngineLexicon = {
  lang: "en",
  defaultAudience: "a general audience",
  noConstraints: "No extra constraints beyond accuracy, clarity, and relevance.",
  toolLabels: {
    chatgpt: "ChatGPT",
    claude: "Claude",
    gemini: "Gemini",
    notebooklm: "NotebookLM",
    image: "Image Generation Tools",
    other: "Other AI Tool",
  },
  outputLabels: {
    text: "Text",
    plan: "Plan",
    table: "Table",
    analysis: "Analysis",
    image: "Image",
    script: "Script",
    research: "Research",
    ad: "Ad",
    content: "Content",
  },
  toneLabels: {
    professional: "Professional",
    simple: "Simple",
    luxurious: "Luxurious",
    educational: "Educational",
    direct: "Direct",
    creative: "Creative",
  },
  roles: {
    text: "an expert writer and editor",
    plan: "a senior strategist and planning consultant",
    table: "a meticulous data analyst and information architect",
    analysis: "a sharp analytical consultant",
    image: "an award-winning art director and visual prompt designer",
    script: "a professional screenwriter and story editor",
    research: "a rigorous research analyst",
    ad: "a senior copywriter and brand strategist",
    content: "a senior content strategist",
  },
  toneDesc: {
    professional: "polished, confident, and precise",
    simple: "plain, friendly, and easy for anyone to follow",
    luxurious: "refined, elegant, and understated",
    educational: "clear, patient, and structured like an excellent lesson",
    direct: "concise, no-fluff, and action-oriented",
    creative: "imaginative, vivid, and original",
  },
  outputSpec: {
    text: "a polished, well-structured text piece with a strong opening, a clear body, and a satisfying conclusion",
    plan: "a phased action plan with numbered steps, owners, timelines, and success measures",
    table: "a clean Markdown table with clear column headers, consistent rows, and a short takeaway note",
    analysis:
      "a structured analysis covering key findings, supporting evidence, trade-offs, and a clear recommendation",
    image:
      "one detailed image-generation prompt plus a short negative prompt, covering subject, composition, lighting, style, palette, and aspect ratio",
    script: "a complete script with scene headings, visual directions, and natural dialogue",
    research:
      "a structured research brief with key questions, evidence-backed findings, credible sources to consult, and open gaps",
    ad: "ad copy built around a strong hook, a clear value proposition, a call to action, and 2–3 variations",
    content:
      "ready-to-publish content with a headline, scannable sections, and a closing call to action",
  },
  formatHint: {
    chatgpt:
      "Clean Markdown with short headings, bullet points, and bold key terms.",
    claude:
      "Clear sections wrapped in simple XML-style tags, ending with the final answer only.",
    gemini: "Numbered sections and concise bullets that are easy to scan.",
    notebooklm:
      "A short grounded answer followed by a table of evidence with citations to the uploaded sources.",
    image:
      "A labeled image prompt, a separate negative-prompt line, and the suggested aspect ratio.",
    other:
      "Clear headings, short paragraphs, and scannable bullet points.",
  },
  imageStyle: {
    professional:
      "clean, modern editorial photography with a premium commercial finish",
    simple: "bright, minimal illustration with soft shapes and an uncluttered layout",
    luxurious:
      "luxury editorial photography with rich textures, cinematic depth, and understated elegance",
    educational:
      "clear, friendly educational illustration with soft colors and an easy-to-read layout",
    direct:
      "bold, high-contrast product photography with one unmistakable focal point",
    creative:
      "surreal, imaginative concept art built around a striking visual metaphor",
  },
  sectionTitles: {
    short: "Short Prompt",
    medium: "Medium Prompt",
    advanced: "Advanced Prompt",
    chatgpt: "Tailored for ChatGPT",
    claude: "Tailored for Claude",
    gemini: "Tailored for Gemini",
    final: "Best Final Version",
    questions: "Clarifying Questions",
  },
  sectionHints: {
    short: "One compact paragraph for quick tasks.",
    medium: "Balanced detail for everyday use.",
    advanced: "Full specification with process and quality bar.",
    chatgpt: "Markdown structure, requirements, and a process checklist.",
    claude: "XML-style tags with a private scratchpad step.",
    gemini: "Numbered output contract and a verification pass.",
    questions: "Questions the AI should ask you before it starts working.",
  },
  finalHint: (toolLabel) => `Copy-ready and tuned for ${toolLabel}.`,
  outputQuestions: {
    text: "How long should the piece be, and is there a specific structure or format you prefer (article, email, guide, memo)?",
    plan: "What is the deadline, budget, and team size, and which milestones matter most?",
    table: "Which columns and how many rows should the table include, and what should each row represent?",
    analysis: "Which decision should this analysis support, and which metrics or time period should it focus on?",
    image: "What aspect ratio, visual style, and brand colors should the image follow — and should any text or logo appear?",
    script: "What is the target duration and platform (short-form video, YouTube, stage, radio), and who are the characters?",
    research: "How deep should the research go, which types of sources count as credible, and how recent must they be?",
    ad: "Which platform and format is the ad for, what is the offer, and what action should the viewer take?",
    content: "Which channel is this for, what is the target length, and what keywords or message must it include?",
  },
  toolQuestions: {
    chatgpt: "Should I show my reasoning or deliver only the final result, and do you want sources cited?",
    claude: "Do you have reference documents I should treat as the only source of truth?",
    gemini: "Should I verify facts against current sources, and would you like more than one option?",
    notebooklm: "Which uploaded sources should I rely on most, and should I quote them directly or paraphrase?",
    image: "Should I avoid people, faces, brands, or text in the image?",
    other: "Does the tool you are using have special capabilities or output limits I should design around?",
  },
  questionsIntro: "Before executing, the AI should ask you these questions:",
  exportLabels: {
    library: "PROMPT ENGINEER PRO — SAVED LIBRARY",
    exportedAt: "Exported at",
    title: "Title",
    tool: "Target tool",
    outputType: "Output type",
    tone: "Tone",
    audience: "Target audience",
    constraints: "Constraints",
    notes: "Notes",
    kind: "Kind",
    kindSession: "Full session (8 parts)",
    kindSingle: "Single prompt",
    savedAt: "Saved at",
    total: "Total prompts",
    favorite: "Favorite",
    yes: "Yes",
    no: "No",
  },
};

export const AR_LEXICON: EngineLexicon = {
  lang: "ar",
  defaultAudience: "جمهور عام",
  noConstraints: "لا توجد قيود إضافية بخلاف الدقة والوضوح والملاءمة.",
  toolLabels: {
    chatgpt: "ChatGPT",
    claude: "Claude",
    gemini: "Gemini",
    notebooklm: "NotebookLM",
    image: "أدوات توليد الصور",
    other: "أداة ذكاء اصطناعي أخرى",
  },
  outputLabels: {
    text: "نص",
    plan: "خطة",
    table: "جدول",
    analysis: "تحليل",
    image: "صورة",
    script: "سكربت",
    research: "بحث",
    ad: "إعلان",
    content: "محتوى",
  },
  toneLabels: {
    professional: "احترافية",
    simple: "بسيطة",
    luxurious: "فاخرة",
    educational: "تعليمية",
    direct: "مباشرة",
    creative: "إبداعية",
  },
  roles: {
    text: "كاتب ومحرر محترف",
    plan: "استشاري استراتيجي وخبير في التخطيط",
    table: "محلل بيانات ومهندس معلومات دقيق",
    analysis: "مستشار تحليلي بارع",
    image: "مدير فني حائز على جوائز ومصمم برومبتات بصرية",
    script: "كاتب سيناريو محترف ومحرر قصصي",
    research: "باحث ومحلل معرفي دقيق",
    ad: "كاتب إعلانات أول واستراتيجي علامات تجارية",
    content: "استراتيجي محتوى أول",
  },
  toneDesc: {
    professional: "احترافية وواثقة ودقيقة",
    simple: "بسيطة وودّية وسهلة الفهم للجميع",
    luxurious: "راقية وأنيقة وهادئة",
    educational: "واضحة وصبورة ومنظمة كدرس متقن",
    direct: "موجزة بلا حشو وتدفع إلى التنفيذ",
    creative: "خيالية وحيوية وأصيلة",
  },
  outputSpec: {
    text: "نص مصقول ومنظم يتضمن افتتاحية قوية ومتنًا واضحًا وخاتمة مقنعة",
    plan: "خطة عمل مرحلية بخطوات مرقمة ومسؤوليات وجدول زمني ومؤشرات نجاح",
    table: "جدول Markdown نظيف بعناوين أعمدة واضحة وصفوف متسقة وملاحظة خلاصة قصيرة",
    analysis: "تحليل منظم يضم أهم النتائج والأدلة والموازنات وتوصية نهائية واضحة",
    image: "وصف تفصيلي واحد لتوليد الصورة مع قائمة استبعاد قصيرة، يغطي الموضوع والتكوين والإضاءة والأسلوب والألوان ونسبة الأبعاد",
    script: "سكربت كامل يتضمن عناوين المشاهد والتوجيهات البصرية وحوارًا طبيعيًا",
    research: "ملخص بحثي منظم يضم الأسئلة الرئيسية والنتائج المدعومة بالأدلة وأبرز المصادر الموثوقة المقترحة والفجوات المتبقية",
    ad: "نص إعلاني يقوم على خطاف قوي وعرض قيمة واضح ودعوة إلى الإجراء مع 2–3 صيغ بديلة",
    content: "محتوى جاهز للنشر بعنوان رئيسي وأقسام سريعة القراءة ودعوة ختامية إلى الإجراء",
  },
  formatHint: {
    chatgpt: "تنسيق Markdown منظم بعناوين قصيرة ونقاط مركزة وتغميق للكلمات المفتاحية.",
    claude: "أقسام واضحة محاطة بوسوم نصية بسيطة على غرار XML، ثم الإجابة النهائية فقط.",
    gemini: "أقسام مرقمة ونقاط موجزة يسهل مسحها بالعين.",
    notebooklm: "إجابة قصيرة مسنودة بالمصادر ثم جدول أدلة يذكر الاقتباسات والمراجع من المصادر المرفوعة.",
    image: "وصف واضح وموسوم للصورة، وسطر منفصل للعناصر المستبعدة، ونسبة الأبعاد المقترحة.",
    other: "عناوين واضحة وفقرات قصيرة ونقاط منظمة.",
  },
  imageStyle: {
    professional: "تصوير تحريري عصري نظيف بلمسة تجارية فاخرة",
    simple: "رسم توضيحي مشرق وبسيط بأشكال ناعمة وتكوين خالٍ من الازدحام",
    luxurious: "تصوير تحريري فاخر بخامات غنية وعمق سينمائي وأناقة هادئة",
    educational: "رسم توضيحي تعليمي واضح وودود بألوان ناعمة وتكوين سهل القراءة",
    direct: "تصوير منتجات جريء وعالي التباين بنقطة تركيز واحدة لا لبس فيها",
    creative: "فن مفهومي سريالي وخيالي يقوم على استعارة بصرية لافتة",
  },
  sectionTitles: {
    short: "برومبت مختصر",
    medium: "برومبت متوسط",
    advanced: "برومبت متقدم",
    chatgpt: "نسخة مخصصة لـ ChatGPT",
    claude: "نسخة مخصصة لـ Claude",
    gemini: "نسخة مخصصة لـ Gemini",
    final: "النسخة النهائية الأفضل",
    questions: "أسئلة التوضيح",
  },
  sectionHints: {
    short: "فقرة واحدة مكثفة للمهام السريعة.",
    medium: "تفاصيل متوازنة للاستخدام اليومي.",
    advanced: "مواصفات كاملة مع خطوات عمل ومعيار جودة.",
    chatgpt: "هيكل Markdown ومتطلبات واضحة وقائمة تحقق.",
    claude: "وسوم على غرار XML مع مساحة تفكير خاصة.",
    gemini: "عقد مخرجات مرقم وخطوة تحقق من الحقائق.",
    questions: "أسئلة يطرحها الذكاء الاصطناعي عليك قبل أن يبدأ العمل.",
  },
  finalHint: (toolLabel) => `جاهز للنسخ ومخصص لـ ${toolLabel}.`,
  outputQuestions: {
    text: "كم يجب أن يكون طول النص، وهل تفضّل بنية أو صيغة معينة (مقال، بريد، دليل، مذكرة)؟",
    plan: "ما الموعد النهائي والميزانية وحجم الفريق، وما أهم المحطات التي يجب التركيز عليها؟",
    table: "ما الأعمدة التي يجب أن يتضمنها الجدول وكم عدد صفوفه، وماذا يمثل كل صف؟",
    analysis: "ما القرار الذي سيدعمه هذا التحليل، وما المؤشرات أو الفترة الزمنية التي يجب التركيز عليها؟",
    image: "ما نسبة الأبعاد والأسلوب البصري وألوان العلامة التي يجب أن تتبعها الصورة؟ وهل يجب أن يظهر نص أو شعار؟",
    script: "ما المدة المستهدفة والمنصة (فيديو قصير، يوتيوب، مسرح، راديو)؟ ومن هم الشخصيات؟",
    research: "ما العمق المطلوب للبحث، وما أنواع المصادر التي تعدّها موثوقة، وما مدى حداثتها المطلوب؟",
    ad: "لأي منصة وصيغة هذا الإعلان، وما العرض المقدّم، وما الإجراء الذي تريد من المشاهد اتخاذه؟",
    content: "لأي قناة هذا المحتوى، وما الطول المستهدف، وما الكلمات المفتاحية أو الرسالة التي يجب أن يتضمنها؟",
  },
  toolQuestions: {
    chatgpt: "هل تريد أن أعرض طريقة تفكيري أم النتيجة النهائية فقط؟ وهل تريد ذكر المصادر؟",
    claude: "هل لديك مستندات مرجعية تريد أن أعتمد عليها مصدرًا وحيدًا للحقيقة؟",
    gemini: "هل أتحقق من الحقائق من مصادر حديثة؟ وهل تفضّل أكثر من خيار؟",
    notebooklm: "ما المصادر المرفوعة التي تريد أن أعتمد عليها أكثر من غيرها؟ وهل أقتطف منها مباشرة أم أعيد الصياغة؟",
    image: "هل هناك أشخاص أو وجوه أو علامات تجارية أو نصوص يجب تجنّبها في الصورة؟",
    other: "هل تتمتع الأداة التي تستخدمها بقدرات خاصة أو حدود في المخرجات يجب أن أراعيها؟",
  },
  questionsIntro: "قبل التنفيذ، ينبغي أن يطرح الذكاء الاصطناعي عليك هذه الأسئلة:",
  exportLabels: {
    library: "مهندس البرومبتات الاحترافي — المكتبة المحفوظة",
    exportedAt: "تاريخ التصدير",
    title: "العنوان",
    tool: "الأداة المستهدفة",
    outputType: "نوع المخرجات",
    tone: "النبرة",
    audience: "الجمهور المستهدف",
    constraints: "القيود",
    notes: "ملاحظات",
    kind: "النوع",
    kindSession: "جلسة كاملة (8 أجزاء)",
    kindSingle: "برومبت واحد",
    savedAt: "تاريخ الحفظ",
    total: "إجمالي البرومبتات",
    favorite: "المفضلة",
    yes: "نعم",
    no: "لا",
  },
};

export function getLexicon(lang: "en" | "ar"): EngineLexicon {
  return lang === "ar" ? AR_LEXICON : EN_LEXICON;
}

/** Builds the numbered list of clarifying questions (shared by both languages). */
export function buildQuestions(lex: EngineLexicon, input: PromptInput): string {
  const items =
    lex.lang === "ar"
      ? [
          "ما أهم نتيجة تريدها من هذا الطلب، وكيف ستحكم على نجاحها؟",
          lex.outputQuestions[input.outputType],
          "من الذي سيقرأ النتيجة أو يستخدمها بالضبط، وما مستوى معرفته بالموضوع؟",
          "هل توجد قيود على العلامة التجارية أو الجوانب القانونية أو الثقافية أو الطول يجب اعتبارها غير قابلة للتنازل؟",
          lex.toolQuestions[input.tool],
          "هل لديك مثال أو مرجع أو محاولة سابقة تريد أن أحاكيها أو أحسّنها؟",
          "ما الصيغة والطول الأنسبان لطريقة استخدامك للنتيجة (مستند، عرض تقديمي، رسالة، جدول)؟",
        ]
      : [
          "What is the single most important outcome you want from this request, and how will you judge whether it succeeded?",
          lex.outputQuestions[input.outputType],
          "Who exactly will read or use the result, and how familiar are they with the topic?",
          "Are there any brand, legal, cultural, or length constraints I should treat as non-negotiable?",
          lex.toolQuestions[input.tool],
          "Do you have an example, reference, or previous attempt I should match or improve on?",
          "What format and length work best for how you will use the result (document, slide outline, message, table)?",
        ];

  const lines = items.map((q, i) => `${i + 1}. ${q}`);
  return `${lex.questionsIntro}\n${lines.join("\n")}`;
}

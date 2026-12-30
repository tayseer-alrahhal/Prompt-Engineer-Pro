import type {
  AiErrorCode,
  Language,
  OutputTypeId,
  SectionId,
  ToneId,
  ToolId,
} from "@/types/prompt";

/**
 * All user-facing UI copy lives here. Prompt content itself is produced by
 * Gemini in the language of the idea the user types.
 */
export interface Dictionary {
  dir: "ltr" | "rtl";
  brand: { name: string; tagline: string };
  nav: { aria: string; generator: string; vault: string };
  theme: { switchToDark: string; switchToLight: string };
  language: { switchLabel: string; other: string; short: string };
  hero: {
    badge: string;
    titleLead: string;
    titleAccent: string;
    subtitle: string;
  };
  tools: Record<ToolId, string>;
  outputs: Record<OutputTypeId, string>;
  tones: Record<ToneId, string>;
  sections: Record<SectionId, string>;
  form: {
    title: string;
    subtitle: string;
    examplesLabel: string;
    ideaLabel: string;
    ideaPlaceholder: string;
    ideaRequired: string;
    toolLabel: string;
    outputLabel: string;
    toneLabel: string;
    audienceLabel: string;
    audiencePlaceholder: string;
    constraintsLabel: string;
    constraintsPlaceholder: string;
    submit: string;
    submitting: string;
    privacyNote: string;
    stages: string[];
  };
  dashboard: {
    emptyTitle: string;
    emptyText: string;
    emptyHint: string;
    title: string;
    subtitle: string;
    copyAll: string;
    saveSession: string;
    sessionSaved: string;
    words: string;
    characters: string;
    generatedTag: string;
    tablistLabel: string;
    resultLabel: string;
  };
  actions: {
    copy: string;
    copied: string;
    save: string;
    saved: string;
    view: string;
    viewFull: string;
    favorite: string;
    unfavorite: string;
    edit: string;
    delete: string;
    close: string;
    cancel: string;
    copyAll: string;
  };
  toasts: {
    copiedSection: (title: string) => string;
    copiedAll: string;
    copyFailed: string;
    savedSection: (title: string) => string;
    savedSession: string;
    favoriteAdded: string;
    favoriteRemoved: string;
    deleted: string;
    updated: string;
    exported: (format: string) => string;
    exportEmpty: string;
    profileSaved: string;
    generated: string;
  };
  aiErrors: Record<AiErrorCode, string>;
  profile: {
    title: string;
    subtitle: string;
    editName: string;
    nameLabel: string;
    namePlaceholder: string;
    saveName: string;
    localBadge: string;
    statSaved: string;
    statFavorites: string;
    statTopTool: string;
    statTopToolEmpty: string;
    memberSince: string;
  };
  library: {
    title: string;
    subtitle: string;
    searchPlaceholder: string;
    searchLabel: string;
    allTools: string;
    allOutputs: string;
    favoritesOnly: string;
    clearFilters: string;
    export: string;
    exportJson: string;
    exportTxt: string;
    newPrompt: string;
    count: (n: number) => string;
    showing: (shown: number, total: number) => string;
    kindSession: string;
    kindSingle: string;
    favorite: string;
    emptyTitle: string;
    emptyText: string;
    emptyCta: string;
    noResultsTitle: string;
    noResultsText: string;
    savedOn: string;
    updatedOn: string;
  };
  modal: {
    viewTitle: string;
    notes: string;
    sections: string;
    copyAll: string;
    editTitle: string;
    titleLabel: string;
    titlePlaceholder: string;
    notesLabel: string;
    notesPlaceholder: string;
    saveChanges: string;
    deleteTitle: string;
    deleteMessage: (title: string) => string;
    deleteConfirm: string;
  };
  footer: { note: string; madeWith: string };
  common: { optional: string; error: string };
}

const EN: Dictionary = {
  dir: "ltr",
  brand: { name: "Prompt Engineer Pro", tagline: "Prompt Engineering Studio" },
  nav: {
    aria: "Main navigation",
    generator: "Prompt Generator",
    vault: "My Profile & Vault",
  },
  theme: { switchToDark: "Switch to dark mode", switchToLight: "Switch to light mode" },
  language: { switchLabel: "Switch language to Arabic", other: "العربية", short: "ع" },
  hero: {
    badge: "Google Gemini · Structured prompt studio",
    titleLead: "Turn a rough idea into a",
    titleAccent: "precision-engineered prompt.",
    subtitle:
      "Describe what you need once. Gemini drafts eight ready-to-use versions — from a short prompt to tool-specific blueprints for ChatGPT, Claude, Gemini, NotebookLM, and image generators.",
  },
  tools: {
    chatgpt: "ChatGPT",
    claude: "Claude",
    gemini: "Gemini",
    notebooklm: "NotebookLM",
    image: "Image Generation",
    other: "Other",
  },
  outputs: {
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
  tones: {
    professional: "Professional",
    simple: "Simple",
    luxurious: "Luxurious",
    educational: "Educational",
    direct: "Direct",
    creative: "Creative",
  },
  sections: {
    short: "Short Prompt",
    medium: "Medium Prompt",
    advanced: "Advanced Prompt",
    chatgpt: "ChatGPT Version",
    claude: "Claude Version",
    gemini: "Gemini Version",
    final: "Best Final Version",
    questions: "Clarifying Questions",
  },
  form: {
    title: "Your brief",
    subtitle:
      "Six quick inputs. Gemini drafts all eight versions — structure, tone, and tool-specific rules included.",
    examplesLabel: "Try an example:",
    ideaLabel: "Idea or Request",
    ideaPlaceholder:
      "e.g., Create a 30-day Instagram launch plan for a specialty coffee roastery releasing a new single-origin blend…",
    ideaRequired: "Please describe your idea first — one clear sentence is enough.",
    toolLabel: "Target AI Tool",
    outputLabel: "Desired Output",
    toneLabel: "Desired Tone",
    audienceLabel: "Target Audience",
    audiencePlaceholder: "e.g., Coffee lovers aged 25–40 who follow specialty cafés",
    constraintsLabel: "Constraints",
    constraintsPlaceholder:
      "What to avoid or include, e.g., No clichés; must include a weekly schedule and 5 reel ideas.",
    submit: "Generate 8 prompts with Gemini",
    submitting: "Gemini is drafting your prompt set…",
    privacyNote:
      "Powered by Google Gemini. Your brief is sent to the generation server only to create your prompts.",
    stages: [
      "Sending your brief to Gemini…",
      "Drafting the short, medium & advanced prompts…",
      "Tailoring the ChatGPT, Claude & Gemini versions…",
      "Polishing the final prompt & questions…",
    ],
  },
  dashboard: {
    emptyTitle: "Your 8-part prompt dashboard",
    emptyText:
      "Fill in the brief and hit generate. Gemini writes all eight sections here, ready to copy or save.",
    emptyHint: "Your last result stays here while you browse the vault.",
    title: "Your prompt set",
    subtitle: "Eight versions, tailored and ready to copy.",
    copyAll: "Copy all 8",
    saveSession: "Save full session",
    sessionSaved: "Session saved",
    words: "words",
    characters: "characters",
    generatedTag: "Generated by Google Gemini",
    tablistLabel: "Prompt versions",
    resultLabel: "Prompt generation result",
  },
  actions: {
    copy: "Copy",
    copied: "Copied",
    save: "Save to Profile",
    saved: "Saved",
    view: "View",
    viewFull: "View Full",
    favorite: "Add to favorites",
    unfavorite: "Remove from favorites",
    edit: "Edit title & notes",
    delete: "Delete",
    close: "Close",
    cancel: "Cancel",
    copyAll: "Copy all",
  },
  toasts: {
    copiedSection: (title) => `Copied “${title}” to clipboard.`,
    copiedAll: "All 8 sections copied to clipboard.",
    copyFailed: "Clipboard access was blocked — select the text and copy it manually.",
    savedSection: (title) => `Saved “${title}” to your vault.`,
    savedSession: "Full 8-part session saved to your vault.",
    favoriteAdded: "Added to favorites.",
    favoriteRemoved: "Removed from favorites.",
    deleted: "Prompt deleted from your vault.",
    updated: "Title and notes updated.",
    exported: (format) => `Library exported as ${format}.`,
    exportEmpty: "Nothing to export yet — save a prompt first.",
    profileSaved: "Profile name updated.",
    generated: "Gemini generated your 8-part prompt set.",
  },
  aiErrors: {
    missing_key:
      "The generation service is temporarily unavailable. Please try again in a moment.",
    invalid_key:
      "The generation service couldn't connect right now. Please try again in a moment.",
    rate_limited: "Gemini's rate limit was reached. Wait a moment, then try again.",
    timeout: "Gemini took too long to respond. Please try again.",
    blocked: "Gemini couldn't answer this request. Try rewording your idea.",
    network:
      "Couldn't reach the generation server. Check your connection and try again.",
    bad_response: "Gemini returned an unexpected response. Please try again.",
    server: "Something went wrong while generating. Please try again.",
    unknown: "Something went wrong while generating. Please try again.",
  },
  profile: {
    title: "My Profile",
    subtitle: "Your prompts, favorites, and library at a glance.",
    editName: "Edit name",
    nameLabel: "Display name",
    namePlaceholder: "Your name",
    saveName: "Save",
    localBadge: "Stored on this device",
    statSaved: "Saved prompts",
    statFavorites: "Favorites",
    statTopTool: "Most-used tool",
    statTopToolEmpty: "No saves yet",
    memberSince: "Member since",
  },
  library: {
    title: "Saved Library",
    subtitle: "Search, filter, and manage everything you have saved.",
    searchPlaceholder: "Search titles, ideas, notes, or prompt text…",
    searchLabel: "Search saved prompts",
    allTools: "All tools",
    allOutputs: "All outputs",
    favoritesOnly: "Favorites only",
    clearFilters: "Clear filters",
    export: "Export library",
    exportJson: "Export as JSON",
    exportTxt: "Export as text",
    newPrompt: "New prompt",
    count: (n) => `${n} saved ${n === 1 ? "prompt" : "prompts"}`,
    showing: (shown, total) => `${shown} of ${total} shown`,
    kindSession: "Full session · 8 parts",
    kindSingle: "Single prompt",
    favorite: "Favorite",
    emptyTitle: "Your vault is empty",
    emptyText:
      "Generate a prompt set and save any version here to build your personal library.",
    emptyCta: "Open the generator",
    noResultsTitle: "No prompts match your filters",
    noResultsText: "Try a different search term or clear the filters to see everything.",
    savedOn: "Saved",
    updatedOn: "Updated",
  },
  modal: {
    viewTitle: "Saved prompt",
    notes: "Notes",
    sections: "Included prompts",
    copyAll: "Copy all",
    editTitle: "Edit title & notes",
    titleLabel: "Title",
    titlePlaceholder: "Give this prompt a memorable name",
    notesLabel: "Notes",
    notesPlaceholder: "Add context, reminders, or where you used this prompt…",
    saveChanges: "Save changes",
    deleteTitle: "Delete this prompt?",
    deleteMessage: (title) =>
      `“${title}” will be permanently removed from your vault. This can’t be undone.`,
    deleteConfirm: "Delete prompt",
  },
  footer: {
    note: "Your profile and library stay in this browser.",
    madeWith: "Prompt Engineer Pro · Developed by Tayseer",
  },
  common: { optional: "optional", error: "Something went wrong" },
};

const AR: Dictionary = {
  dir: "rtl",
  brand: { name: "مهندس البرومبتات الاحترافي", tagline: "Prompt Engineer Pro" },
  nav: {
    aria: "التنقل الرئيسي",
    generator: "مولّد البرومبتات",
    vault: "ملفي والخزنة",
  },
  theme: { switchToDark: "التبديل إلى الوضع الداكن", switchToLight: "التبديل إلى الوضع الفاتح" },
  language: { switchLabel: "Switch language to English", other: "English", short: "EN" },
  hero: {
    badge: "Google Gemini · استوديو برومبتات منظمة",
    titleLead: "حوّل فكرتك البسيطة إلى",
    titleAccent: "برومبت احترافي متكامل.",
    subtitle:
      "اشرح فكرتك مرة واحدة، ويصوغ لك Gemini ثماني نسخ جاهزة للاستخدام — من برومبت مختصر إلى نسخ مخصصة لـ ChatGPT وClaude وGemini وNotebookLM ومولّدات الصور.",
  },
  tools: {
    chatgpt: "ChatGPT",
    claude: "Claude",
    gemini: "Gemini",
    notebooklm: "NotebookLM",
    image: "توليد الصور",
    other: "أخرى",
  },
  outputs: {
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
  tones: {
    professional: "احترافية",
    simple: "بسيطة",
    luxurious: "فاخرة",
    educational: "تعليمية",
    direct: "مباشرة",
    creative: "إبداعية",
  },
  sections: {
    short: "برومبت مختصر",
    medium: "برومبت متوسط",
    advanced: "برومبت متقدم",
    chatgpt: "نسخة ChatGPT",
    claude: "نسخة Claude",
    gemini: "نسخة Gemini",
    final: "النسخة النهائية الأفضل",
    questions: "أسئلة التوضيح",
  },
  form: {
    title: "ملخص فكرتك",
    subtitle:
      "ستة مدخلات سريعة، وGemini يصوغ لك ثماني نسخ — بالبنية والنبرة وقواعد كل أداة.",
    examplesLabel: "جرّب مثالًا جاهزًا:",
    ideaLabel: "الفكرة أو الطلب",
    ideaPlaceholder:
      "مثال: أعدّ خطة محتوى لمدة 30 يومًا على إنستغرام لمحمصة قهوة مختصة تطلق خلطة إثيوبية جديدة…",
    ideaRequired: "اكتب فكرتك أولًا — جملة واحدة واضحة تكفي.",
    toolLabel: "أداة الذكاء الاصطناعي المستهدفة",
    outputLabel: "المخرجات المطلوبة",
    toneLabel: "نبرة الكتابة",
    audienceLabel: "الجمهور المستهدف",
    audiencePlaceholder: "مثال: عشاق القهوة المختصة من عمر 25 إلى 40 سنة",
    constraintsLabel: "القيود والشروط",
    constraintsPlaceholder:
      "ما يجب تجنّبه أو الالتزام به، مثال: بلا عبارات مستهلكة؛ أضف جدول نشر أسبوعيًا و5 أفكار ريلز.",
    submit: "أنشئ 8 برومبتات عبر Gemini",
    submitting: "جارٍ صياغة حزمة البرومبتات عبر Gemini…",
    privacyNote:
      "مدعوم بـ Google Gemini. يُرسَل ملخصك إلى خادم التوليد فقط لإنشاء البرومبتات.",
    stages: [
      "نرسل ملخصك إلى Gemini…",
      "نصوغ البرومبت المختصر والمتوسط والمتقدم…",
      "نخصص نسخ ChatGPT وClaude وGemini…",
      "نصقل البرومبت النهائي والأسئلة التوضيحية…",
    ],
  },
  dashboard: {
    emptyTitle: "لوحة البرومبتات المكوّنة من 8 أجزاء",
    emptyText:
      "املأ الملخص واضغط على إنشاء، وسيكتب Gemini الأجزاء الثمانية هنا جاهزة للنسخ أو الحفظ.",
    emptyHint: "تبقى آخر نتيجة هنا أثناء تنقّلك بين المولّد والخزنة.",
    title: "حزمة البرومبتات",
    subtitle: "ثماني نسخ مخصّصة وجاهزة للنسخ.",
    copyAll: "نسخ الأجزاء الثمانية",
    saveSession: "حفظ الجلسة كاملة",
    sessionSaved: "تم حفظ الجلسة",
    words: "كلمة",
    characters: "حرفًا",
    generatedTag: "أُنشئت بواسطة Google Gemini",
    tablistLabel: "نسخ البرومبت",
    resultLabel: "نتيجة توليد البرومبتات",
  },
  actions: {
    copy: "نسخ",
    copied: "تم النسخ",
    save: "حفظ في الملف",
    saved: "محفوظ",
    view: "عرض",
    viewFull: "عرض كامل",
    favorite: "أضف إلى المفضلة",
    unfavorite: "إزالة من المفضلة",
    edit: "تعديل العنوان والملاحظات",
    delete: "حذف",
    close: "إغلاق",
    cancel: "إلغاء",
    copyAll: "نسخ الكل",
  },
  toasts: {
    copiedSection: (title) => `تم نسخ «${title}» إلى الحافظة.`,
    copiedAll: "تم نسخ الأجزاء الثمانية إلى الحافظة.",
    copyFailed: "تعذّر الوصول إلى الحافظة — حدّد النص وانسخه يدويًا.",
    savedSection: (title) => `تم حفظ «${title}» في خزنتك.`,
    savedSession: "تم حفظ الجلسة الكاملة (8 أجزاء) في خزنتك.",
    favoriteAdded: "أُضيف إلى المفضلة.",
    favoriteRemoved: "أُزيل من المفضلة.",
    deleted: "تم حذف البرومبت من خزنتك.",
    updated: "تم تحديث العنوان والملاحظات.",
    exported: (format) => `تم تصدير المكتبة بصيغة ${format}.`,
    exportEmpty: "لا يوجد ما يُصدَّر بعد — احفظ برومبتًا أولًا.",
    profileSaved: "تم تحديث اسم الملف الشخصي.",
    generated: "أنشأ Gemini حزمة البرومبتات المكوّنة من 8 أجزاء.",
  },
  aiErrors: {
    missing_key:
      "خدمة التوليد غير متاحة مؤقتًا. حاول مرة أخرى بعد قليل.",
    invalid_key:
      "تعذّر على خدمة التوليد الاتصال الآن. حاول مرة أخرى بعد قليل.",
    rate_limited: "تم بلوغ حدّ الطلبات في Gemini. انتظر لحظة ثم أعد المحاولة.",
    timeout: "استغرق Gemini وقتًا طويلًا للرد. حاول مرة أخرى.",
    blocked: "تعذّر على Gemini الإجابة عن هذا الطلب. جرّب إعادة صياغة فكرتك.",
    network: "تعذّر الوصول إلى خادم التوليد. تحقق من اتصالك ثم أعد المحاولة.",
    bad_response: "أعاد Gemini استجابة غير متوقعة. حاول مرة أخرى.",
    server: "حدث خطأ أثناء التوليد. حاول مرة أخرى.",
    unknown: "حدث خطأ أثناء التوليد. حاول مرة أخرى.",
  },
  profile: {
    title: "ملفي الشخصي",
    subtitle: "برومبتاتك ومفضلاتك ومكتبتك في لمحة واحدة.",
    editName: "تعديل الاسم",
    nameLabel: "الاسم المعروض",
    namePlaceholder: "اسمك",
    saveName: "حفظ",
    localBadge: "محفوظ على هذا الجهاز",
    statSaved: "برومبتات محفوظة",
    statFavorites: "مفضلة",
    statTopTool: "الأداة الأكثر استخدامًا",
    statTopToolEmpty: "لا يوجد بعد",
    memberSince: "عضو منذ",
  },
  library: {
    title: "المكتبة المحفوظة",
    subtitle: "ابحث وصفِّ وأدر كل ما حفظته.",
    searchPlaceholder: "ابحث في العناوين أو الأفكار أو الملاحظات أو نص البرومبت…",
    searchLabel: "البحث في البرومبتات المحفوظة",
    allTools: "كل الأدوات",
    allOutputs: "كل المخرجات",
    favoritesOnly: "المفضلة فقط",
    clearFilters: "مسح الفلاتر",
    export: "تصدير المكتبة",
    exportJson: "تصدير بصيغة JSON",
    exportTxt: "تصدير كنص",
    newPrompt: "برومبت جديد",
    count: (n) => {
      if (n === 1) return "برومبت واحد محفوظ";
      if (n === 2) return "برومبتان محفوظان";
      if (n >= 3 && n <= 10) return `${n} برومبتات محفوظة`;
      return `${n} برومبتًا محفوظًا`;
    },
    showing: (shown, total) => `عرض ${shown} من ${total}`,
    kindSession: "جلسة كاملة · 8 أجزاء",
    kindSingle: "برومبت واحد",
    favorite: "مفضلة",
    emptyTitle: "خزنتك فارغة",
    emptyText: "أنشئ حزمة برومبتات واحفظ أي نسخة هنا لبناء مكتبتك الشخصية.",
    emptyCta: "افتح المولّد",
    noResultsTitle: "لا توجد برومبتات تطابق الفلاتر",
    noResultsText: "جرّب كلمة بحث أخرى أو امسح الفلاتر لعرض كل المحفوظات.",
    savedOn: "حُفظ في",
    updatedOn: "آخر تحديث",
  },
  modal: {
    viewTitle: "البرومبت المحفوظ",
    notes: "ملاحظات",
    sections: "الأجزاء المحفوظة",
    copyAll: "نسخ الكل",
    editTitle: "تعديل العنوان والملاحظات",
    titleLabel: "العنوان",
    titlePlaceholder: "أعطِ هذا البرومبت اسمًا يسهل تذكّره",
    notesLabel: "الملاحظات",
    notesPlaceholder: "أضف سياقًا أو تذكيرًا أو المكان الذي استخدمت فيه هذا البرومبت…",
    saveChanges: "حفظ التغييرات",
    deleteTitle: "حذف هذا البرومبت؟",
    deleteMessage: (title) =>
      `سيُحذف «${title}» نهائيًا من خزنتك، ولا يمكن التراجع عن هذا الإجراء.`,
    deleteConfirm: "حذف البرومبت",
  },
  footer: {
    note: "ملفك الشخصي ومكتبتك يبقيان داخل هذا المتصفح فقط.",
    madeWith: "مهندس البرومبتات الاحترافي · تطوير تيسير",
  },
  common: { optional: "اختياري", error: "حدث خطأ ما" },
};

export const DICTIONARIES: Record<Language, Dictionary> = { en: EN, ar: AR };

export function getDictionary(language: Language): Dictionary {
  return DICTIONARIES[language];
}

import type { PromptInput, SectionId } from "@/types/prompt";
import { EN_LEXICON as L, buildQuestions } from "./lexicon";
import {
  endWithPeriod,
  normalizeInput,
  oneLine,
  stripEnd,
  upperFirst,
} from "./helpers";

/** English templates for the 8 generated sections. */
export function buildEnglishSections(
  input: PromptInput,
): Record<SectionId, string> {
  const c = normalizeInput(input, L);
  const role = L.roles[c.outputType];

  return {
    short: buildShort(c, role),
    medium: buildMedium(c, role),
    advanced: buildAdvanced(c, role),
    chatgpt: buildChatGpt(c, role, false),
    claude: buildClaude(c, role, false),
    gemini: buildGemini(c, role, false),
    final: buildFinal(c, role),
    questions: buildQuestions(L, c),
  };
}

/** Picks the blueprint that matches the selected target tool. */
function buildFinal(c: PromptInput, role: string): string {
  switch (c.tool) {
    case "chatgpt":
      return buildChatGpt(c, role, true);
    case "claude":
      return buildClaude(c, role, true);
    case "gemini":
      return buildGemini(c, role, true);
    case "notebooklm":
      return buildNotebookLm(c, true);
    case "image":
      return buildImage(c, true);
    default:
      return buildOther(c, role, true);
  }
}

/* ------------------------------------------------------------------ */
/* 1. Short prompt                                                     */
/* ------------------------------------------------------------------ */
function buildShort(c: PromptInput, role: string): string {
  const task = upperFirst(endWithPeriod(stripEnd(oneLine(c.idea))));
  return [
    `Act as ${role}.`,
    task,
    `Audience: ${c.audience}.`,
    `Deliver ${L.outputSpec[c.outputType]}.`,
    `Tone: ${L.toneDesc[c.tone]}.`,
    `Constraints: ${c.constraints}`,
  ].join(" ");
}

/* ------------------------------------------------------------------ */
/* 2. Medium prompt                                                    */
/* ------------------------------------------------------------------ */
function buildMedium(c: PromptInput, role: string): string {
  return [
    `Role: Act as ${role}.`,
    "",
    `Task: ${c.idea}`,
    "",
    `Target audience: ${c.audience}`,
    `Deliverable: ${L.outputSpec[c.outputType]}.`,
    `Tone: ${L.toneDesc[c.tone]}.`,
    `Constraints: ${c.constraints}`,
    `Format: ${L.formatHint[c.tool]}`,
    "",
    "If critical information is missing, ask up to 3 short clarifying questions before starting. Otherwise, begin immediately and deliver the finished result — not a plan to do it.",
  ].join("\n");
}

/* ------------------------------------------------------------------ */
/* 3. Advanced prompt                                                  */
/* ------------------------------------------------------------------ */
function buildAdvanced(c: PromptInput, role: string): string {
  return [
    "# Role",
    `You are ${role}. You plan before you write and hold every output to a professional standard.`,
    "",
    "# Objective",
    c.idea,
    "",
    "# Audience & Context",
    `- Primary audience: ${c.audience}`,
    "- Desired outcome: a result the audience can use immediately, without rewriting it first.",
    `- Tone: ${L.toneDesc[c.tone]}.`,
    "",
    "# Deliverable",
    `${upperFirst(L.outputSpec[c.outputType])}.`,
    "",
    "# Requirements",
    "1. Lead with the result and make every paragraph earn its place.",
    `2. Apply the following constraints strictly: ${c.constraints}`,
    "3. Be specific: prefer concrete examples, numbers, and named steps over vague advice.",
    "4. Never invent facts, statistics, quotes, or sources. If something is uncertain, label it clearly as an assumption.",
    `5. ${L.formatHint[c.tool]}`,
    "",
    "# Process",
    "1. Restate the goal in one sentence and list any assumptions you are making.",
    "2. Sketch the structure internally before writing; do not show rough notes.",
    "3. Produce the deliverable in full.",
    "4. Review it against every requirement and constraint above, fix any gaps, and only then respond.",
    "",
    "# Quality Bar",
    "The output is ready when a busy reader in the target audience can read it once and act on it immediately.",
    "",
    "If a critical detail is missing, ask up to 3 targeted questions before starting.",
  ].join("\n");
}

/* ------------------------------------------------------------------ */
/* 4. Tailored for ChatGPT (also the final blueprint when selected)    */
/* ------------------------------------------------------------------ */
function buildChatGpt(c: PromptInput, role: string, final: boolean): string {
  const requirements = [
    "Address the task directly and completely; leave no part of the request unanswered.",
    "Organize the response with Markdown headings, short paragraphs, and bullets where they improve scanability.",
    "Be concrete: use specific examples, numbers, or steps instead of generic advice.",
    "Do not fabricate facts, statistics, quotes, or sources; mark assumptions clearly.",
    final
      ? 'Deliver the final result only — no preamble, no apologies, and no explanation of your process.'
      : "Finish with a brief checklist confirming that each requirement above has been met.",
    final
      ? 'End with a short "Next step" line that suggests one concrete action.'
      : "Keep the total length appropriate to the task — thorough, but never padded.",
  ];

  const process = final
    ? [
        "Identify the goal and note any assumptions in one line.",
        "Draft the deliverable, then tighten it: cut filler, sharpen wording, verify every constraint.",
        "Return only the polished final version.",
      ]
    : [
        "Identify the goal and note any assumptions in one line.",
        "Plan the structure internally; show only the finished work.",
        "Check the result against every requirement and constraint before replying.",
      ];

  return [
    `# Role`,
    `You are ${role}. You think clearly, structure your work, and deliver polished results.`,
    "",
    `# Task`,
    c.idea,
    "",
    `# Context`,
    `- Audience: ${c.audience}`,
    `- Desired output: ${L.outputSpec[c.outputType]}.`,
    `- Tone: ${L.toneDesc[c.tone]}.`,
    `- Constraints: ${c.constraints}`,
    "",
    `# Requirements`,
    ...requirements.map((r, i) => `${i + 1}. ${r}`),
    "",
    `# Process`,
    ...process.map((p, i) => `${i + 1}. ${p}`),
    "",
    "If critical information is missing, ask up to 3 targeted questions before answering.",
  ].join("\n");
}

/* ------------------------------------------------------------------ */
/* 5. Tailored for Claude (also the final blueprint when selected)     */
/* ------------------------------------------------------------------ */
function buildClaude(c: PromptInput, role: string, final: boolean): string {
  const scratch = final
    ? "Before answering, think briefly inside <scratchpad></scratchpad>: outline the response and check it against every constraint. Then write only the polished final version outside the tags."
    : "Before answering, think the task through step by step inside <scratchpad></scratchpad> — outline, draft, and self-critique there. Then write the finished answer outside the tags. If reference documents are provided, ground your answer in <documents></documents> and point to the relevant part when you use it.";

  const constraints = [
    `- ${c.constraints}`,
    "- Do not invent facts, statistics, quotes, or sources. If something is uncertain, say so and state your assumption.",
    "- Prefer plain, precise language over filler.",
  ];
  if (final) {
    constraints.push(
      "- Deliver only the final result outside the scratchpad — no preamble and no meta-commentary.",
      "- End with one concrete next step, or a short list of open questions if something essential is still unclear.",
    );
  }

  return [
    "<role>",
    `You are ${role}. You are thoughtful, precise, and you care about getting the details right.`,
    "</role>",
    "",
    "<context>",
    `- Audience: ${c.audience}`,
    `- Tone: ${L.toneDesc[c.tone]}.`,
    `- Desired output: ${L.outputSpec[c.outputType]}.`,
    "</context>",
    "",
    "<task>",
    c.idea,
    "</task>",
    "",
    "<constraints>",
    ...constraints,
    "</constraints>",
    "",
    "<output_format>",
    `${upperFirst(L.outputSpec[c.outputType])}. ${L.formatHint[c.tool]}`,
    "</output_format>",
    "",
    "<quality_bar>",
    "The result should feel complete and considered: nothing essential missing, nothing unnecessary added.",
    "</quality_bar>",
    "",
    scratch,
  ].join("\n");
}

/* ------------------------------------------------------------------ */
/* 6. Tailored for Gemini (also the final blueprint when selected)     */
/* ------------------------------------------------------------------ */
function buildGemini(c: PromptInput, role: string, final: boolean): string {
  return [
    "## Objective",
    `Act as ${role}. ${c.idea}`,
    "",
    "## Context",
    `- Audience: ${c.audience}`,
    `- Tone: ${L.toneDesc[c.tone]}.`,
    `- Constraints: ${c.constraints}`,
    "",
    "## Output Contract",
    `1. ${upperFirst(L.outputSpec[c.outputType])}.`,
    "2. Keep the structure scannable: numbered sections and concise bullet points.",
    "3. Be specific and practical — include examples, numbers, or steps where they add value.",
    "4. Separate facts from assumptions clearly; never invent statistics, quotes, or sources.",
    '5. Verify names, numbers, dates, and calculations before including them. If unsure, say "uncertain" and explain why.',
    final
      ? "6. Return only the final deliverable — no preamble and no summary of your process — and close with one concrete next step."
      : '6. Finish with a short "Assumptions & gaps" note listing anything you could not verify or had to assume.',
    "",
    "## Instructions",
    "- If a critical detail is missing, ask up to 3 quick questions first; otherwise proceed.",
    final
      ? "- Run a final quality pass against the Output Contract before replying."
      : "- At the end, offer one alternative angle only if a meaningfully different option exists.",
  ].join("\n");
}

/* ------------------------------------------------------------------ */
/* NotebookLM blueprint                                                */
/* ------------------------------------------------------------------ */
function buildNotebookLm(c: PromptInput, final: boolean): string {
  return [
    "Role: You are a meticulous research assistant answering exclusively from the sources I have uploaded to NotebookLM.",
    `Goal: ${c.idea}`,
    `Audience: ${c.audience}`,
    `Tone: ${L.toneDesc[c.tone]}.`,
    `Constraints: ${c.constraints}`,
    "",
    "Grounding rules",
    "1. Use only information found in the uploaded sources. Do not add outside knowledge, even if you know it to be true.",
    "2. Cite the supporting source after every claim in brackets, e.g. [Source: document name, section or page].",
    "3. When sources disagree, present both positions side by side and note which one has stronger support.",
    '4. If the answer is not in the sources, write "Not found in the sources" and describe the evidence that is missing.',
    "5. Quote sparingly and accurately; paraphrase everything else in your own words.",
    "",
    "Output",
    `- ${upperFirst(L.outputSpec[c.outputType])}.`,
    "- Organize the response with short Markdown headings and bullets, then add a table of evidence with the columns: Claim | Evidence | Source.",
    final
      ? "- Deliver only the finished, citation-ready result. Close with the 2–3 source gaps most worth filling next."
      : "- Close with up to 3 follow-up questions the uploaded sources can answer next.",
  ].join("\n");
}

/* ------------------------------------------------------------------ */
/* Image generation tools blueprint                                    */
/* ------------------------------------------------------------------ */
const IMAGE_NEGATIVE_PROMPT =
  "blurry, low resolution, distorted proportions, extra limbs, watermark, signature, cluttered background, harsh flash, oversaturated colors, deformed text";

function buildImage(c: PromptInput, final: boolean): string {
  const brief = upperFirst(endWithPeriod(stripEnd(oneLine(c.idea))));
  const style = L.imageStyle[c.tone];
  const quality = final
    ? "razor-sharp focus, physically based rendering, 8K detail, high dynamic range, museum-grade finish"
    : "ultra-detailed, high dynamic range, editorial quality";

  const lines = [
    "Use the paragraph below directly in your image generator.",
    "",
    "Image prompt:",
    `${brief} Render it as ${style}, designed to appeal to ${c.audience}. Composition: one clear focal point, balanced negative space, rule-of-thirds framing. Lighting: soft, directional, natural-looking light with gentle contrast. Color palette: cohesive and restrained, led by 2–3 harmonious colors. Camera: 50mm lens, shallow depth of field, crisp focus on the main subject. Mood: ${L.toneDesc[c.tone]}. Extra constraints: ${c.constraints} Finish: ${quality}.`,
    "",
    "Negative prompt:",
    IMAGE_NEGATIVE_PROMPT,
    "",
    "Settings: aspect ratio 16:9 (use 4:5 for social feeds). Avoid any text, letters, or logos in the image unless explicitly requested.",
  ];

  if (final) {
    lines.push(
      "",
      "Priority order (most important first): subject → composition → lighting → style. Keep the negative prompt attached to every variation.",
    );
  }

  return lines.join("\n");
}

/* ------------------------------------------------------------------ */
/* Generic blueprint for any other tool                                */
/* ------------------------------------------------------------------ */
function buildOther(c: PromptInput, role: string, final: boolean): string {
  const lines = [
    "# Role",
    `You are ${role}.`,
    "",
    "# Task",
    c.idea,
    "",
    "# Audience & Tone",
    `- Audience: ${c.audience}`,
    `- Tone: ${L.toneDesc[c.tone]}.`,
    "",
    "# Deliverable",
    `${upperFirst(L.outputSpec[c.outputType])}.`,
    "",
    "# Constraints",
    `- ${c.constraints}`,
    "- Do not invent facts, statistics, quotes, or sources; state assumptions clearly.",
    "",
    "# Output Format",
    L.formatHint[c.tool],
    "",
    "Ask up to 3 clarifying questions first if critical details are missing; otherwise produce the deliverable directly.",
  ];

  if (final) {
    lines.push(
      "",
      "# Final Pass",
      "- Return only the polished deliverable: no preamble, no process notes.",
      "- Before replying, check every requirement and constraint once more.",
      "- End with one concrete next step.",
    );
  }

  return lines.join("\n");
}

import type { Language, SavedPrompt } from "@/types/prompt";
import { getLexicon } from "./engine/lexicon";
import { fileDateStamp, formatDate } from "./format";

/** Machine-readable backup of the whole vault. */
export function buildExportJson(prompts: SavedPrompt[]): string {
  return JSON.stringify(
    {
      app: "Prompt Engineer Pro",
      version: 1,
      exportedAt: new Date().toISOString(),
      count: prompts.length,
      prompts,
    },
    null,
    2,
  );
}

/** Human-readable text backup, localised in the given language. */
export function buildExportText(
  prompts: SavedPrompt[],
  language: Language,
): string {
  const lex = getLexicon(language);
  const labels = lex.exportLabels;
  const divider = "=".repeat(60);
  const thinDivider = "-".repeat(60);

  const blocks = prompts.map((prompt, index) => {
    const lines: string[] = [
      thinDivider,
      `[${index + 1}] ${prompt.title}`,
      thinDivider,
      `${labels.favorite}: ${prompt.favorite ? labels.yes : labels.no}`,
      `${labels.tool}: ${lex.toolLabels[prompt.tool] ?? prompt.tool}`,
      `${labels.outputType}: ${lex.outputLabels[prompt.outputType] ?? prompt.outputType}`,
      `${labels.tone}: ${lex.toneLabels[prompt.tone] ?? prompt.tone}`,
      `${labels.savedAt}: ${formatDate(prompt.createdAt, language)}`,
      `${labels.kind}: ${prompt.kind === "session" ? labels.kindSession : labels.kindSingle}`,
    ];

    if (prompt.notes.trim()) {
      lines.push("", `${labels.notes}:`, prompt.notes.trim());
    }

    for (const section of prompt.sections) {
      lines.push("", `### ${section.title}`, "", section.content);
    }

    return lines.join("\n");
  });

  return [
    divider,
    labels.library,
    divider,
    `${labels.exportedAt}: ${new Date().toISOString()}`,
    `${labels.total}: ${prompts.length}`,
    "",
    ...blocks,
    "",
    divider,
  ].join("\n");
}

/** Triggers a browser download for an in-memory text file. */
export function downloadTextFile(
  filename: string,
  content: string,
  mimeType: string,
): void {
  const blob = new Blob([content], { type: `${mimeType};charset=utf-8` });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  // Give the browser a tick to start the download before revoking.
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function exportFilename(extension: "json" | "txt"): string {
  return `prompt-engineer-pro-library-${fileDateStamp()}.${extension}`;
}

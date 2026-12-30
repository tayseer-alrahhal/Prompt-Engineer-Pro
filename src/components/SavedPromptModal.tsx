"use client";

import { Check, Copy, Layers, Star } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { formatDate } from "@/lib/format";
import type { Dictionary } from "@/lib/i18n";
import type { Language, SavedPrompt, SavedSection } from "@/types/prompt";
import { OUTPUT_ICONS, SECTION_ICONS, TOOL_ICONS } from "./iconMaps";
import Modal, { ModalCloseButton } from "./ui/Modal";

interface SavedPromptModalProps {
  prompt: SavedPrompt | null;
  dict: Dictionary;
  lang: Language;
  onClose: () => void;
  onCopy: (text: string, successMessage: string) => Promise<boolean>;
}

/** Joins every stored section of a saved prompt into one copy-ready text. */
function joinSections(sections: SavedSection[]): string {
  return sections
    .map((section, index) => `## ${index + 1}. ${section.title}\n\n${section.content}`)
    .join("\n\n---\n\n");
}

/** Read-only "View Full" modal for a saved prompt or full session. */
export default function SavedPromptModal({
  prompt,
  dict,
  lang,
  onClose,
  onCopy,
}: SavedPromptModalProps) {
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const timer = useRef<number | null>(null);

  // Clear the "copied" pulse whenever another prompt is opened.
  useEffect(() => {
    setCopiedKey(null);
  }, [prompt?.id]);

  useEffect(
    () => () => {
      if (timer.current) window.clearTimeout(timer.current);
    },
    [],
  );

  async function handleCopy(key: string, text: string, message: string) {
    const ok = await onCopy(text, message);
    if (!ok) return;
    setCopiedKey(key);
    if (timer.current) window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setCopiedKey(null), 1800);
  }

  const ToolIcon = prompt ? (TOOL_ICONS[prompt.tool] ?? TOOL_ICONS.other) : null;
  const OutputIcon = prompt
    ? (OUTPUT_ICONS[prompt.outputType] ?? OUTPUT_ICONS.text)
    : null;
  const isSession = prompt?.kind === "session";
  const wasEdited = prompt ? prompt.updatedAt - prompt.createdAt > 60_000 : false;
  const chipClass = "chip flex items-center gap-1.5 px-2.5 py-1 text-[11px] font-medium";

  return (
    <Modal
      open={Boolean(prompt)}
      onClose={onClose}
      labelledBy="view-prompt-title"
      widthClass="sm:max-w-2xl"
    >
      {prompt && ToolIcon && OutputIcon && (
        <>
          {/* Header */}
          <header className="flex shrink-0 items-start gap-3 border-b-[3px] border-[var(--hard-border)] bg-[var(--bg-muted)] p-5 sm:p-6">
            <span
              className="icon-tile h-10 w-10"
              aria-hidden="true"
            >
              <ToolIcon size={18} />
            </span>
            <div className="min-w-0 flex-1">
              <p className="kicker">
                {dict.modal.viewTitle}
              </p>
              <h2
                id="view-prompt-title"
                dir="auto"
                className="mt-2 text-xl font-bold leading-snug tracking-tight text-ink [overflow-wrap:anywhere] rtl:tracking-normal"
              >
                {prompt.title}
              </h2>
              <p className="mt-1.5 text-[11.5px] font-medium text-ink-soft">
                {dict.library.savedOn} {formatDate(prompt.createdAt, lang)}
                {wasEdited && (
                  <>
                    {" · "}
                    {dict.library.updatedOn} {formatDate(prompt.updatedAt, lang)}
                  </>
                )}
              </p>
            </div>
            <ModalCloseButton onClick={onClose} label={dict.actions.close} />
          </header>

          {/* Scrollable body */}
          <div className="soft-scrollbar min-h-0 flex-1 space-y-5 overflow-y-auto px-5 py-5 sm:px-6">
            {/* Meta chips */}
            <div className="flex flex-wrap items-center gap-1.5">
              <span className={chipClass}>
                <ToolIcon size={12} aria-hidden="true" />
                {dict.tools[prompt.tool]}
              </span>
              <span className={chipClass}>
                <OutputIcon size={12} aria-hidden="true" />
                {dict.outputs[prompt.outputType]}
              </span>
              <span className={chipClass}>{dict.tones[prompt.tone]}</span>
              <span className={chipClass}>
                <Layers size={12} aria-hidden="true" />
                {isSession ? dict.library.kindSession : dict.library.kindSingle}
              </span>
              {prompt.favorite && (
                <span className={`${chipClass} chip-accent`}>
                  <Star size={12} fill="currentColor" aria-hidden="true" />
                  {dict.library.favorite}
                </span>
              )}
            </div>

            {/* Idea + notes */}
            <div className="surface-muted p-4">
              <p className="text-[11px] font-bold text-ink-soft">
                {dict.form.ideaLabel}
              </p>
              <p dir="auto" className="prompt-text prompt-text-compact mt-2 text-ink">
                {prompt.idea}
              </p>
              {prompt.notes.trim() && (
                <>
                  <p className="mt-4 border-t-2 border-[var(--hard-border)] pt-3 text-[11px] font-bold text-ink-soft">
                    {dict.modal.notes}
                  </p>
                  <p
                    dir="auto"
                    className="prompt-text prompt-text-compact mt-2 text-ink-soft"
                  >
                    {prompt.notes}
                  </p>
                </>
              )}
            </div>

            {/* Sections */}
            <div className="space-y-4">
              {prompt.sections.map((section) => {
                const SectionIcon = SECTION_ICONS[section.id] ?? Layers;
                const key = `${prompt.id}:${section.id}`;
                const copied = copiedKey === key;

                return (
                  <section
                    key={key}
                    className="section-box"
                    aria-label={section.title}
                  >
                    <div className="flex items-center gap-2.5 border-b-2 border-[var(--hard-border)] bg-[var(--bg-muted)] px-3.5 py-2.5 sm:px-4">
                      <span
                        className="icon-tile h-8 w-8"
                        aria-hidden="true"
                      >
                        <SectionIcon size={15} />
                      </span>
                      <h3
                        dir="auto"
                        className="min-w-0 flex-1 text-[13.5px] font-bold leading-snug text-ink"
                      >
                        {section.title}
                      </h3>
                      <button
                        type="button"
                        onClick={() =>
                          handleCopy(
                            key,
                            section.content,
                            dict.toasts.copiedSection(section.title),
                          )
                        }
                        className="btn flex shrink-0 items-center gap-1.5 px-3 py-1.5 text-[11.5px]"
                        style={copied ? { color: "var(--success)" } : undefined}
                        aria-label={`${dict.actions.copy}: ${section.title}`}
                      >
                        {copied ? (
                          <Check size={12} aria-hidden="true" />
                        ) : (
                          <Copy size={12} aria-hidden="true" />
                        )}
                        <span>{copied ? dict.actions.copied : dict.actions.copy}</span>
                      </button>
                    </div>
                    <div
                      dir="auto"
                      lang={prompt.language}
                      className="prompt-text prompt-text-compact px-3.5 py-4 text-ink sm:px-4"
                    >
                      {section.content}
                    </div>
                  </section>
                );
              })}
            </div>
          </div>

          {/* Footer */}
          <footer className="flex shrink-0 flex-col gap-2.5 border-t-[3px] border-[var(--hard-border)] bg-[var(--bg-muted)] p-5 sm:flex-row sm:justify-end sm:p-6">
            <button
              type="button"
              onClick={() =>
                handleCopy(
                  `${prompt.id}:all`,
                  joinSections(prompt.sections),
                  dict.toasts.copiedAll,
                )
              }
              className="btn-primary flex flex-1 items-center justify-center gap-2 px-5 py-3 text-sm sm:flex-none"
            >
              {copiedKey === `${prompt.id}:all` ? (
                <Check size={15} aria-hidden="true" />
              ) : (
                <Copy size={15} aria-hidden="true" />
              )}
              <span>
                {copiedKey === `${prompt.id}:all`
                  ? dict.actions.copied
                  : dict.actions.copyAll}
              </span>
            </button>
            <button
              type="button"
              onClick={onClose}
              className="btn flex items-center justify-center px-5 py-3 text-sm sm:min-w-[110px]"
            >
              {dict.actions.close}
            </button>
          </footer>
        </>
      )}
    </Modal>
  );
}

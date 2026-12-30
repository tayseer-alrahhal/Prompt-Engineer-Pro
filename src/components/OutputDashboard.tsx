"use client";

import {
  Bookmark,
  BookmarkCheck,
  Check,
  Copy,
  Info,
  Sparkles,
} from "lucide-react";
import {
  useEffect,
  useRef,
  useState,
  type KeyboardEvent,
} from "react";
import { countWords } from "@/lib/engine";
import type { Dictionary } from "@/lib/i18n";
import {
  SECTION_IDS,
  type GeneratedPromptSet,
  type GeneratedSection,
  type SectionId,
} from "@/types/prompt";
import { SECTION_ICONS } from "./iconMaps";

interface OutputDashboardProps {
  dict: Dictionary;
  result: GeneratedPromptSet | null;
  /** True once this exact section of the current run has been saved. */
  isSectionSaved: (sectionId: SectionId) => boolean;
  /** True once the current run has been saved as a full session. */
  isSessionSaved: boolean;
  /** Copies text and reports the result; resolves to true on success. */
  onCopy: (text: string, successMessage: string) => Promise<boolean>;
  onSaveSection: (section: GeneratedSection) => void;
  onSaveSession: () => void;
}

/** Joins every section into one copy-ready block. */
function buildFullSessionText(result: GeneratedPromptSet): string {
  return result.sections
    .map((section, index) => `## ${index + 1}. ${section.title}\n\n${section.content}`)
    .join("\n\n---\n\n");
}

/**
 * Output workbench: an empty index of the eight parts before the first run,
 * then a tabbed viewer for every generated version with copy/save actions.
 */
export default function OutputDashboard({
  dict,
  result,
  isSectionSaved,
  isSessionSaved,
  onCopy,
  onSaveSection,
  onSaveSession,
}: OutputDashboardProps) {
  // "Best Final Version" is the most useful landing tab after generating.
  const [activeId, setActiveId] = useState<SectionId>("final");
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const trayRef = useRef<HTMLDivElement>(null);
  const tabRefs = useRef<Partial<Record<SectionId, HTMLButtonElement | null>>>({});
  const copyTimer = useRef<number | null>(null);

  // Reset the tab whenever a new prompt set arrives.
  useEffect(() => {
    if (result) setActiveId("final");
  }, [result?.id]); // eslint-disable-line react-hooks/exhaustive-deps

  // Keep the active tab visible by scrolling only the tab tray.
  useEffect(() => {
    const tray = trayRef.current;
    const tab = tabRefs.current[activeId];
    if (!result || !tray || !tab) return;
    const trayRect = tray.getBoundingClientRect();
    const tabRect = tab.getBoundingClientRect();
    const delta =
      tabRect.left + tabRect.width / 2 - (trayRect.left + trayRect.width / 2);
    if (Math.abs(delta) > 4) {
      tray.scrollBy({ left: delta, behavior: "smooth" });
    }
  }, [activeId, result]);

  useEffect(
    () => () => {
      if (copyTimer.current) window.clearTimeout(copyTimer.current);
    },
    [],
  );

  async function handleCopy(key: string, text: string, message: string) {
    const ok = await onCopy(text, message);
    if (!ok) return;
    setCopiedKey(key);
    if (copyTimer.current) window.clearTimeout(copyTimer.current);
    copyTimer.current = window.setTimeout(() => setCopiedKey(null), 1800);
  }

  function handleTabKeys(event: KeyboardEvent<HTMLDivElement>) {
    const keys = ["ArrowRight", "ArrowLeft", "Home", "End"];
    if (!keys.includes(event.key)) return;
    event.preventDefault();

    const currentIndex = SECTION_IDS.indexOf(activeId);
    let nextIndex = currentIndex;
    if (event.key === "Home") {
      nextIndex = 0;
    } else if (event.key === "End") {
      nextIndex = SECTION_IDS.length - 1;
    } else {
      // In RTL the visual direction of the arrow keys is mirrored.
      const forward = (event.key === "ArrowRight") !== (dict.dir === "rtl");
      nextIndex =
        (currentIndex + (forward ? 1 : -1) + SECTION_IDS.length) %
        SECTION_IDS.length;
    }

    const nextId = SECTION_IDS[nextIndex];
    setActiveId(nextId);
    tabRefs.current[nextId]?.focus();
  }

  /* ----------------------------- Empty state ---------------------------- */
  if (!result) {
    return (
      <section
        id="dashboard"
        aria-label={dict.dashboard.emptyTitle}
        className="min-w-0 scroll-mt-6"
      >
        <div className="surface overflow-hidden">
          <div className="px-6 pt-7 sm:px-8 sm:pt-8">
            <div className="flex items-center justify-between gap-3">
              <span className="kicker" aria-hidden="true">
                02
              </span>
              <Sparkles size={18} className="shrink-0 text-ink-muted" aria-hidden="true" />
            </div>
            <h2 className="mt-2 text-[22px] font-bold tracking-tight text-ink rtl:tracking-normal sm:text-2xl">
              {dict.dashboard.emptyTitle}
            </h2>
          </div>

          <div className="px-6 pb-7 pt-4 sm:px-8 sm:pb-8">
            <p className="max-w-2xl text-sm font-normal leading-relaxed text-ink-soft">
              {dict.dashboard.emptyText}
            </p>

            <ol className="mt-6 grid list-none grid-cols-1 gap-2.5 min-[420px]:grid-cols-2">
              {SECTION_IDS.map((id, index) => {
                const Icon = SECTION_ICONS[id];
                return (
                  <li
                    key={id}
                    className="flex items-center gap-3 rounded-[10px] border border-line bg-[var(--bg-muted)] px-4 py-3"
                  >
                    <span
                      className="w-5 shrink-0 font-mono text-[11px] font-medium tabular-nums text-ink-muted"
                      aria-hidden="true"
                    >
                      {String(index + 1).padStart(2, "0")}
                    </span>
                    <span className="min-w-0 flex-1 text-[12.5px] font-medium leading-snug text-ink-soft">
                      {dict.sections[id]}
                    </span>
                    <Icon
                      size={14}
                      className="shrink-0 text-ink-muted"
                      aria-hidden="true"
                    />
                  </li>
                );
              })}
            </ol>

            <p className="mt-6 flex items-start gap-2 border-t border-line pt-4 text-xs font-normal leading-relaxed text-ink-muted">
              <Info size={14} className="mt-0.5 shrink-0 text-accent" aria-hidden="true" />
              <span>{dict.dashboard.emptyHint}</span>
            </p>
          </div>
        </div>
      </section>
    );
  }

  /* ------------------------------ Result -------------------------------- */
  const activeSection =
    result.sections.find((section) => section.id === activeId) ?? result.sections[0];
  const ActiveIcon = SECTION_ICONS[activeSection.id];
  const sectionSaved = isSectionSaved(activeSection.id);
  const sectionCopied = copiedKey === `section:${activeSection.id}`;
  const allCopied = copiedKey === "all";

  return (
    <section
      id="dashboard"
      aria-label={dict.dashboard.resultLabel}
      className="min-w-0 scroll-mt-6"
    >
      <div className="animate-fade-up">
        {/* Header */}
        <div className="mb-5 flex flex-col gap-4 sm:mb-6 sm:flex-row sm:items-end sm:justify-between">
          <div className="min-w-0">
            <span className="kicker max-w-full whitespace-normal">
              <span
                className="h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--accent)]"
                aria-hidden="true"
              />
              <span>{dict.dashboard.generatedTag}</span>
            </span>
            <h2 className="mt-2.5 text-[26px] font-bold leading-tight tracking-tight text-ink rtl:tracking-normal sm:text-[32px]">
              {dict.dashboard.title}
            </h2>
            <p className="mt-1.5 text-[13.5px] font-normal text-ink-soft sm:text-sm">
              {dict.dashboard.subtitle}
            </p>
          </div>

          <div className="flex flex-col gap-2.5 min-[420px]:flex-row">
            <button
              type="button"
              onClick={() =>
                handleCopy("all", buildFullSessionText(result), dict.toasts.copiedAll)
              }
              className="btn flex items-center justify-center gap-2 px-4 py-2.5 text-xs"
            >
              {allCopied ? (
                <Check size={14} className="text-accent-strong" aria-hidden="true" />
              ) : (
                <Copy size={14} aria-hidden="true" />
              )}
              <span>{allCopied ? dict.actions.copied : dict.dashboard.copyAll}</span>
            </button>
            <button
              type="button"
              onClick={onSaveSession}
              disabled={isSessionSaved}
              className={`btn flex items-center justify-center gap-2 px-4 py-2.5 text-xs ${
                isSessionSaved ? "btn-saved" : ""
              }`}
            >
              {isSessionSaved ? (
                <BookmarkCheck size={14} aria-hidden="true" />
              ) : (
                <Bookmark size={14} aria-hidden="true" />
              )}
              <span>
                {isSessionSaved ? dict.dashboard.sessionSaved : dict.dashboard.saveSession}
              </span>
            </button>
          </div>
        </div>

        {/* Tabbed panel */}
        <div className="surface overflow-hidden">
          <div
            ref={trayRef}
            role="tablist"
            aria-label={dict.dashboard.tablistLabel}
            onKeyDown={handleTabKeys}
            className="no-scrollbar flex gap-1.5 overflow-x-auto border-b border-line bg-[var(--bg-muted)] px-3 py-3 sm:px-5"
          >
            {result.sections.map((section) => {
              const Icon = SECTION_ICONS[section.id];
              const active = section.id === activeSection.id;
              return (
                <button
                  key={section.id}
                  ref={(node) => {
                    tabRefs.current[section.id] = node;
                  }}
                  type="button"
                  role="tab"
                  id={`prompt-tab-${section.id}`}
                  aria-selected={active}
                  aria-controls={`prompt-panel-${section.id}`}
                  tabIndex={active ? 0 : -1}
                  onClick={() => setActiveId(section.id)}
                  className="tab relative flex shrink-0 items-center gap-1.5 whitespace-nowrap px-3.5 py-2 text-[12.5px]"
                >
                  <Icon size={14} aria-hidden="true" />
                  <span>{dict.sections[section.id]}</span>
                  {isSectionSaved(section.id) && (
                    <span
                      className="h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--accent)]"
                      aria-hidden="true"
                    />
                  )}
                </button>
              );
            })}
          </div>

          <div
            key={activeSection.id}
            role="tabpanel"
            id={`prompt-panel-${activeSection.id}`}
            aria-labelledby={`prompt-tab-${activeSection.id}`}
            tabIndex={0}
            className={`animate-fade-up px-5 py-6 sm:px-8 sm:py-8 ${
              activeSection.id === "final" ? "tab-panel-final" : ""
            }`}
          >
            {/* Section heading + actions */}
            <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
              <div className="flex min-w-0 items-start gap-3.5">
                <span
                  className="icon-tile mt-0.5 h-10 w-10"
                  aria-hidden="true"
                >
                  <ActiveIcon size={17} />
                </span>
                <div className="min-w-0">
                  <h3 className="text-xl font-bold tracking-tight text-ink rtl:tracking-normal sm:text-[22px]">
                    {activeSection.title}
                  </h3>
                  <p className="mt-1.5 text-[13.5px] font-normal leading-relaxed text-ink-soft">
                    {activeSection.hint}
                  </p>
                </div>
              </div>

              <div className="flex shrink-0 items-center gap-2.5">
                <button
                  type="button"
                  onClick={() =>
                    handleCopy(
                      `section:${activeSection.id}`,
                      activeSection.content,
                      dict.toasts.copiedSection(dict.sections[activeSection.id]),
                    )
                  }
                  className="btn flex flex-1 items-center justify-center gap-2 px-4 py-2.5 text-xs md:flex-none"
                  style={sectionCopied ? { color: "var(--success)" } : undefined}
                >
                  {sectionCopied ? (
                    <Check size={14} aria-hidden="true" />
                  ) : (
                    <Copy size={14} aria-hidden="true" />
                  )}
                  <span>{sectionCopied ? dict.actions.copied : dict.actions.copy}</span>
                </button>
                <button
                  type="button"
                  disabled={sectionSaved}
                  onClick={() => onSaveSection(activeSection)}
                  className={`btn flex flex-1 items-center justify-center gap-2 px-4 py-2.5 text-xs md:flex-none ${
                    sectionSaved ? "btn-saved" : ""
                  }`}
                >
                  {sectionSaved ? (
                    <BookmarkCheck size={14} aria-hidden="true" />
                  ) : (
                    <Bookmark size={14} aria-hidden="true" />
                  )}
                  <span>{sectionSaved ? dict.actions.saved : dict.actions.save}</span>
                </button>
              </div>
            </div>

            {/* Prompt body */}
            <div className="output-box soft-scrollbar mt-5 max-h-[560px] overflow-y-auto p-5 sm:p-6">
              <div
                dir="auto"
                className="prompt-text text-ink"
                lang={result.language}
              >
                {activeSection.content}
              </div>
            </div>

            {/* Meta */}
            <div className="mt-5 flex flex-wrap items-center gap-x-3 gap-y-2 text-[12px] font-normal text-ink-soft">
              <span className="tabular-nums">
                {countWords(activeSection.content)} {dict.dashboard.words}
              </span>
              <span aria-hidden="true">·</span>
              <span className="tabular-nums">
                {activeSection.content.length} {dict.dashboard.characters}
              </span>
              <span className="chip ms-auto inline-flex items-center gap-1.5 px-3 py-1 text-[11px] font-medium">
                {dict.tools[result.input.tool]} · {dict.outputs[result.input.outputType]} ·{" "}
                {dict.tones[result.input.tone]}
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

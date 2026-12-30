"use client";

import {
  ChevronDown,
  Download,
  FileJson,
  FileText,
  FolderOpen,
  Plus,
  RotateCcw,
  Search,
  SearchX,
  Sparkles,
  Star,
  X,
} from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import type { Dictionary } from "@/lib/i18n";
import {
  OUTPUT_TYPE_IDS,
  TOOL_IDS,
  type Language,
  type OutputTypeId,
  type SavedPrompt,
  type SavedPromptPatch,
  type ToolId,
  type UserProfile,
} from "@/types/prompt";
import ConfirmDialog from "./ui/ConfirmDialog";
import EditPromptModal from "./EditPromptModal";
import LibraryCard from "./LibraryCard";
import ProfileCard from "./ProfileCard";
import SavedPromptModal from "./SavedPromptModal";

interface ProfileViewProps {
  dict: Dictionary;
  lang: Language;
  profile: UserProfile;
  prompts: SavedPrompt[];
  onRenameProfile: (name: string) => void;
  onToggleFavorite: (id: string) => void;
  onUpdatePrompt: (id: string, patch: SavedPromptPatch) => void;
  onDeletePrompt: (id: string) => void;
  onCopy: (text: string, successMessage: string) => Promise<boolean>;
  onExport: (format: "json" | "txt") => void;
  onGoToGenerator: () => void;
}

type ToolFilter = ToolId | "all";
type OutputFilter = OutputTypeId | "all";

/**
 * Arabic-aware search normalisation: ignores diacritics and tatweel, folds
 * alef/ya/ta-marbuta variants and collapses whitespace so "اطفال" finds
 * "الأطفال" and "مكتبه" finds "مكتبة".
 */
function normalizeSearch(value: string): string {
  return value
    .toLowerCase()
    .replace(/[\u064B-\u0652\u0640\u200c-\u200f]/g, "")
    .replace(/[أإآ]/g, "ا")
    .replace(/ى/g, "ي")
    .replace(/ة/g, "ه")
    .replace(/\s+/g, " ")
    .trim();
}

/** Joins every section of a multi-part saved prompt for quick copy. */
function joinAllSections(prompt: SavedPrompt): string {
  return prompt.sections
    .map((section, index) => `## ${index + 1}. ${section.title}\n\n${section.content}`)
    .join("\n\n---\n\n");
}

function FilterSelect({
  id,
  label,
  value,
  onChange,
  options,
}: {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  options: { value: string; label: string }[];
}) {
  return (
    <div className="relative min-w-0 sm:min-w-[150px] xl:w-[172px]">
      <label htmlFor={id} className="sr-only">
        {label}
      </label>
      <select
        id={id}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="field cursor-pointer appearance-none py-2.5 pe-9 ps-3 text-[13px] font-bold"
      >
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
      <ChevronDown
        size={15}
        className="pointer-events-none absolute end-3 top-1/2 -translate-y-1/2 text-ink-soft"
        aria-hidden="true"
      />
    </div>
  );
}

/**
 * "My Profile & Vault": profile card, searchable/filterable saved library,
 * export menu and the view/edit/delete modals.
 */
export default function ProfileView({
  dict,
  lang,
  profile,
  prompts,
  onRenameProfile,
  onToggleFavorite,
  onUpdatePrompt,
  onDeletePrompt,
  onCopy,
  onExport,
  onGoToGenerator,
}: ProfileViewProps) {
  const [query, setQuery] = useState("");
  const [toolFilter, setToolFilter] = useState<ToolFilter>("all");
  const [outputFilter, setOutputFilter] = useState<OutputFilter>("all");
  const [favoritesOnly, setFavoritesOnly] = useState(false);

  const [viewingId, setViewingId] = useState<string | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [exportOpen, setExportOpen] = useState(false);
  const exportRef = useRef<HTMLDivElement>(null);

  // Close the export menu on outside click / Escape.
  useEffect(() => {
    if (!exportOpen) return;
    function handlePointerDown(event: MouseEvent) {
      if (exportRef.current && !exportRef.current.contains(event.target as Node)) {
        setExportOpen(false);
      }
    }
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") setExportOpen(false);
    }
    document.addEventListener("mousedown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [exportOpen]);

  const filtered = useMemo(() => {
    const needle = normalizeSearch(query);
    return prompts.filter((prompt) => {
      if (toolFilter !== "all" && prompt.tool !== toolFilter) return false;
      if (outputFilter !== "all" && prompt.outputType !== outputFilter) return false;
      if (favoritesOnly && !prompt.favorite) return false;
      if (!needle) return true;

      const haystack = [
        prompt.title,
        prompt.notes,
        prompt.idea,
        ...prompt.sections.flatMap((section) => [section.title, section.content]),
      ]
        .join(" ");
      return normalizeSearch(haystack).includes(needle);
    });
  }, [prompts, query, toolFilter, outputFilter, favoritesOnly]);

  const hasActiveFilters =
    query.trim() !== "" ||
    toolFilter !== "all" ||
    outputFilter !== "all" ||
    favoritesOnly;

  // Derived from the live list so a deleted prompt closes its modal instantly.
  const viewingPrompt = prompts.find((prompt) => prompt.id === viewingId) ?? null;
  const editingPrompt = prompts.find((prompt) => prompt.id === editingId) ?? null;
  const deletingPrompt = prompts.find((prompt) => prompt.id === deletingId) ?? null;

  function clearFilters() {
    setQuery("");
    setToolFilter("all");
    setOutputFilter("all");
    setFavoritesOnly(false);
  }

  function handleCopyPrompt(prompt: SavedPrompt) {
    if (prompt.sections.length === 1) {
      const only = prompt.sections[0];
      void onCopy(only.content, dict.toasts.copiedSection(only.title));
    } else {
      void onCopy(joinAllSections(prompt), dict.toasts.copiedAll);
    }
  }

  const toolOptions = [
    { value: "all", label: dict.library.allTools },
    ...TOOL_IDS.map((id) => ({ value: id, label: dict.tools[id] })),
  ];
  const outputOptions = [
    { value: "all", label: dict.library.allOutputs },
    ...OUTPUT_TYPE_IDS.map((id) => ({ value: id, label: dict.outputs[id] })),
  ];

  return (
    <div className="space-y-8 sm:space-y-10">
      {/* Profile */}
      <ProfileCard
        dict={dict}
        lang={lang}
        profile={profile}
        prompts={prompts}
        onRename={onRenameProfile}
      />

      <section aria-labelledby="library-title" className="space-y-4">
        <div className="flex items-center gap-2.5 px-0.5">
          <span className="kicker" aria-hidden="true">
            03
          </span>
          <div className="min-w-0">
            <h2
              id="library-title"
              className="text-2xl font-bold tracking-tight text-ink rtl:tracking-normal sm:text-3xl"
            >
              {dict.library.title}
            </h2>
            <p className="mt-1 text-[13px] font-medium text-ink-soft sm:text-sm">
              {dict.library.subtitle}
            </p>
          </div>
        </div>

        {/* Toolbar */}
        <div className="surface p-4 sm:p-5">
          <div className="flex flex-col gap-3 xl:flex-row xl:items-center">
            <div className="relative min-w-0 flex-1">
              <Search
                size={16}
                className="pointer-events-none absolute start-3.5 top-1/2 -translate-y-1/2 text-ink-soft"
                aria-hidden="true"
              />
              <input
                type="text"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder={dict.library.searchPlaceholder}
                aria-label={dict.library.searchLabel}
                className="field py-2.5 pe-10 ps-10 text-sm font-medium"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => setQuery("")}
                  aria-label={dict.library.clearFilters}
                  title={dict.library.clearFilters}
                  className="btn absolute end-2 top-1/2 grid h-8 w-8 -translate-y-1/2 place-items-center text-ink-soft"
                >
                  <X size={13} aria-hidden="true" />
                </button>
              )}
            </div>

            <div className="flex flex-col gap-2 sm:flex-row sm:flex-wrap xl:flex-nowrap">
              <FilterSelect
                id="filter-tool"
                label={dict.form.toolLabel}
                value={toolFilter}
                onChange={(value) => setToolFilter(value as ToolFilter)}
                options={toolOptions}
              />
              <FilterSelect
                id="filter-output"
                label={dict.form.outputLabel}
                value={outputFilter}
                onChange={(value) => setOutputFilter(value as OutputFilter)}
                options={outputOptions}
              />
              <button
                type="button"
                aria-pressed={favoritesOnly}
                onClick={() => setFavoritesOnly((value) => !value)}
                className="pill flex items-center justify-center gap-1.5 whitespace-nowrap px-3 py-2.5 text-[13px] font-bold"
              >
                <Star
                  size={14}
                  fill={favoritesOnly ? "currentColor" : "none"}
                  aria-hidden="true"
                />
                <span>{dict.library.favoritesOnly}</span>
              </button>
            </div>
          </div>

          <div className="mt-4 flex flex-col gap-3 border-t-2 border-[var(--hard-border)] pt-4 sm:flex-row sm:items-center sm:justify-between">
            <p className="flex flex-wrap items-center gap-x-3 gap-y-1.5 text-[13px] font-medium text-ink-soft">
              <span className="tabular-nums">
                {hasActiveFilters
                  ? dict.library.showing(filtered.length, prompts.length)
                  : dict.library.count(prompts.length)}
              </span>
              {hasActiveFilters && (
                <button
                  type="button"
                  onClick={clearFilters}
                  className="font-bold text-accent-strong underline decoration-2 underline-offset-4 transition-colors hover:text-ink"
                >
                  {dict.library.clearFilters}
                </button>
              )}
            </p>

            <div className="flex flex-wrap items-center gap-2">
              {/* Export menu */}
              <div ref={exportRef} className="relative">
                <button
                  type="button"
                  aria-haspopup="menu"
                  aria-expanded={exportOpen}
                  onClick={() => setExportOpen((value) => !value)}
                  className="btn flex items-center gap-1.5 px-3.5 py-2.5 text-xs"
                >
                  <Download size={14} aria-hidden="true" />
                  <span>{dict.library.export}</span>
                  <ChevronDown
                    size={13}
                    className={`transition-transform duration-200 ${
                      exportOpen ? "rotate-180" : ""
                    }`}
                    aria-hidden="true"
                  />
                </button>

                {exportOpen && (
                  <div
                    role="menu"
                    aria-label={dict.library.export}
                    className="surface absolute end-0 top-[calc(100%+8px)] z-30 w-60 animate-pop p-1.5"
                  >
                    <button
                      type="button"
                      role="menuitem"
                      onClick={() => {
                        setExportOpen(false);
                        onExport("json");
                      }}
                      className="flex w-full items-center gap-2.5 rounded-[2px] px-3 py-2.5 text-start text-[13px] font-bold text-ink transition-colors hover:bg-[#b9a779] hover:text-[#161616]"
                    >
                      <FileJson size={15} className="shrink-0" aria-hidden="true" />
                      <span>{dict.library.exportJson}</span>
                    </button>
                    <button
                      type="button"
                      role="menuitem"
                      onClick={() => {
                        setExportOpen(false);
                        onExport("txt");
                      }}
                      className="flex w-full items-center gap-2.5 rounded-[2px] px-3 py-2.5 text-start text-[13px] font-bold text-ink transition-colors hover:bg-[#b9a779] hover:text-[#161616]"
                    >
                      <FileText size={15} className="shrink-0" aria-hidden="true" />
                      <span>{dict.library.exportTxt}</span>
                    </button>
                  </div>
                )}
              </div>

              <button
                type="button"
                onClick={onGoToGenerator}
                className="btn-primary flex items-center gap-1.5 px-3.5 py-2.5 text-xs"
              >
                <Plus size={14} aria-hidden="true" />
                <span>{dict.library.newPrompt}</span>
              </button>
            </div>
          </div>
        </div>

        {/* Library content */}
        {prompts.length === 0 ? (
          <div className="surface flex animate-fade-up flex-col items-center px-6 py-12 text-center sm:py-16">
            <span
              className="icon-tile h-12 w-12"
              aria-hidden="true"
            >
              <FolderOpen size={21} />
            </span>
            <h3 className="mt-4 text-xl font-bold text-ink">
              {dict.library.emptyTitle}
            </h3>
            <p className="mt-2 max-w-md text-sm font-medium leading-relaxed text-ink-soft">
              {dict.library.emptyText}
            </p>
            <button
              type="button"
              onClick={onGoToGenerator}
              className="btn-primary mt-6 flex items-center gap-2 px-5 py-3 text-sm"
            >
              <Sparkles size={15} aria-hidden="true" />
              <span>{dict.library.emptyCta}</span>
            </button>
          </div>
        ) : filtered.length === 0 ? (
          <div className="surface flex animate-fade-up flex-col items-center px-6 py-12 text-center sm:py-14">
            <span
              className="icon-tile h-12 w-12"
              aria-hidden="true"
            >
              <SearchX size={21} />
            </span>
            <h3 className="mt-4 text-xl font-bold text-ink">
              {dict.library.noResultsTitle}
            </h3>
            <p className="mt-2 max-w-md text-sm font-medium leading-relaxed text-ink-soft">
              {dict.library.noResultsText}
            </p>
            <button
              type="button"
              onClick={clearFilters}
              className="btn mt-6 flex items-center gap-2 px-5 py-3 text-sm"
            >
              <RotateCcw size={14} aria-hidden="true" />
              <span>{dict.library.clearFilters}</span>
            </button>
          </div>
        ) : (
          <div className="grid gap-5 md:grid-cols-2 xl:gap-6">
            {filtered.map((prompt, index) => (
              <LibraryCard
                key={prompt.id}
                prompt={prompt}
                dict={dict}
                lang={lang}
                index={index}
                onView={() => setViewingId(prompt.id)}
                onCopy={() => handleCopyPrompt(prompt)}
                onToggleFavorite={() => onToggleFavorite(prompt.id)}
                onEdit={() => setEditingId(prompt.id)}
                onDelete={() => setDeletingId(prompt.id)}
              />
            ))}
          </div>
        )}
      </section>

      {/* Modals */}
      <SavedPromptModal
        prompt={viewingPrompt}
        dict={dict}
        lang={lang}
        onClose={() => setViewingId(null)}
        onCopy={onCopy}
      />

      <EditPromptModal
        prompt={editingPrompt}
        dict={dict}
        onClose={() => setEditingId(null)}
        onSave={(id, patch) => {
          onUpdatePrompt(id, patch);
          setEditingId(null);
        }}
      />

      <ConfirmDialog
        open={Boolean(deletingPrompt)}
        title={dict.modal.deleteTitle}
        message={
          deletingPrompt ? dict.modal.deleteMessage(deletingPrompt.title) : ""
        }
        confirmLabel={dict.modal.deleteConfirm}
        cancelLabel={dict.actions.cancel}
        onCancel={() => setDeletingId(null)}
        onConfirm={() => {
          if (deletingId) onDeletePrompt(deletingId);
          setDeletingId(null);
        }}
      />
    </div>
  );
}

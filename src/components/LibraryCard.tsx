"use client";

import { Copy, Eye, FileText, Layers, Pencil, Star, Trash2 } from "lucide-react";
import type { ReactNode } from "react";
import { formatDate } from "@/lib/format";
import type { Dictionary } from "@/lib/i18n";
import type { Language, SavedPrompt } from "@/types/prompt";
import { OUTPUT_ICONS, TOOL_ICONS } from "./iconMaps";

interface LibraryCardProps {
  prompt: SavedPrompt;
  dict: Dictionary;
  lang: Language;
  /** Position in the filtered list, used only for the stagger animation. */
  index: number;
  onView: () => void;
  onCopy: () => void;
  onToggleFavorite: () => void;
  onEdit: () => void;
  onDelete: () => void;
}

interface IconActionProps {
  label: string;
  onClick: () => void;
  danger?: boolean;
  children: ReactNode;
}

function IconAction({ label, onClick, danger = false, children }: IconActionProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      title={label}
      className={`icon-btn grid h-10 w-10 shrink-0 place-items-center ${
        danger ? "icon-btn-danger" : ""
      }`}
    >
      {children}
    </button>
  );
}

/** A saved prompt (single section or full session) displayed as an index card. */
export default function LibraryCard({
  prompt,
  dict,
  lang,
  index,
  onView,
  onCopy,
  onToggleFavorite,
  onEdit,
  onDelete,
}: LibraryCardProps) {
  const ToolIcon = TOOL_ICONS[prompt.tool] ?? TOOL_ICONS.other;
  const OutputIcon = OUTPUT_ICONS[prompt.outputType] ?? OUTPUT_ICONS.text;
  const firstSection = prompt.sections[0];
  const isSession = prompt.kind === "session";

  const kindLabel = isSession
    ? dict.library.kindSession
    : firstSection
      ? `${dict.library.kindSingle} · ${dict.sections[firstSection.id] ?? ""}`
      : dict.library.kindSingle;

  const wasEdited = prompt.updatedAt - prompt.createdAt > 60_000;

  return (
    <article
      className="surface library-card flex animate-fade-up flex-col overflow-hidden"
      style={{ animationDelay: `${Math.min(index, 7) * 35}ms` }}
    >
      {/* Filing strip: tool · output · kind + favorite toggle */}
      <div className="flex items-center justify-between gap-3 border-b border-line bg-[var(--bg-muted)] px-5 py-3">
        <div className="flex min-w-0 flex-wrap items-center gap-x-2 gap-y-0.5 text-[11px] font-medium text-ink-soft">
          <span className="inline-flex items-center gap-1.5 font-semibold text-ink">
            <ToolIcon size={13} aria-hidden="true" />
            {dict.tools[prompt.tool]}
          </span>
          <span aria-hidden="true">·</span>
          <span className="inline-flex items-center gap-1.5">
            <OutputIcon size={12} aria-hidden="true" />
            {dict.outputs[prompt.outputType]}
          </span>
          <span aria-hidden="true">·</span>
          <span className="inline-flex items-center gap-1.5">
            {isSession ? (
              <Layers size={12} aria-hidden="true" />
            ) : (
              <FileText size={12} aria-hidden="true" />
            )}
            {kindLabel}
          </span>
        </div>

        <button
          type="button"
          onClick={onToggleFavorite}
          aria-pressed={prompt.favorite}
          aria-label={prompt.favorite ? dict.actions.unfavorite : dict.actions.favorite}
          title={prompt.favorite ? dict.actions.unfavorite : dict.actions.favorite}
          className={`icon-btn grid h-8 w-8 shrink-0 place-items-center rounded-full ${
            prompt.favorite ? "btn-favorite" : ""
          }`}
        >
          <Star
            size={15}
            fill={prompt.favorite ? "currentColor" : "none"}
            aria-hidden="true"
          />
        </button>
      </div>

      <div className="flex flex-1 flex-col gap-4 px-5 py-5 sm:px-6 sm:py-6">
        {/* Title block */}
        <div className="min-w-0">
          <h3
            dir="auto"
            className="line-clamp-2 text-base font-semibold leading-snug tracking-tight text-ink rtl:tracking-normal"
            title={prompt.title}
          >
            {prompt.title}
          </h3>
          <p className="mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11.5px] font-normal text-ink-muted">
            <span>
              {dict.library.savedOn} {formatDate(prompt.createdAt, lang)}
            </span>
            {wasEdited && (
              <>
                <span aria-hidden="true">·</span>
                <span>
                  {dict.library.updatedOn} {formatDate(prompt.updatedAt, lang)}
                </span>
              </>
            )}
          </p>
        </div>

        {/* Idea preview. The clamp lives on a child of the wrapper: a clamped
            element must not be a direct flex item or its display is blockified
            and `line-clamp` stops working. */}
        <div className="min-w-0">
          <p
            dir="auto"
            className="line-clamp-2 text-[13px] font-normal leading-relaxed text-ink-soft [overflow-wrap:anywhere]"
          >
            <span className="font-semibold text-ink">{dict.form.ideaLabel}: </span>
            {prompt.idea}
          </p>
        </div>

        {/* Notes preview as a marginal note with a thin golden rule */}
        {prompt.notes.trim() && (
          <div className="min-w-0 border-s-2 border-[var(--wheat-300)] ps-3.5">
            <p
              dir="auto"
              className="line-clamp-2 text-[13px] font-normal leading-relaxed text-ink-soft [overflow-wrap:anywhere]"
            >
              {prompt.notes}
            </p>
          </div>
        )}

        {/* Actions */}
        <div className="mt-auto flex items-center gap-1.5 pt-2">
          <button
            type="button"
            onClick={onView}
            className="btn me-1 flex flex-1 items-center justify-center gap-2 px-4 py-2.5 text-[13px]"
          >
            <Eye size={14} aria-hidden="true" />
            <span>{dict.actions.viewFull}</span>
          </button>
          <IconAction label={dict.actions.copy} onClick={onCopy}>
            <Copy size={14} aria-hidden="true" />
          </IconAction>
          <IconAction label={dict.actions.edit} onClick={onEdit}>
            <Pencil size={14} aria-hidden="true" />
          </IconAction>
          <IconAction label={dict.actions.delete} onClick={onDelete} danger>
            <Trash2 size={14} aria-hidden="true" />
          </IconAction>
        </div>
      </div>
    </article>
  );
}

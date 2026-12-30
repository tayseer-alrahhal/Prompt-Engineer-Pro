"use client";

import {
  Bookmark,
  CalendarDays,
  Check,
  Layers,
  Lock,
  Pencil,
  Star,
  User,
  X,
} from "lucide-react";
import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type FormEvent,
  type ReactNode,
} from "react";
import { formatMonthYear, getInitials } from "@/lib/format";
import type { Dictionary } from "@/lib/i18n";
import {
  TOOL_IDS,
  type Language,
  type SavedPrompt,
  type ToolId,
  type UserProfile,
} from "@/types/prompt";
import { TOOL_ICONS } from "./iconMaps";

interface ProfileCardProps {
  dict: Dictionary;
  lang: Language;
  profile: UserProfile;
  prompts: SavedPrompt[];
  onRename: (name: string) => void;
}

interface StatCardProps {
  icon: ReactNode;
  label: string;
  value: string;
  valueClassName?: string;
  valueTitle?: string;
}

function StatCard({
  icon,
  label,
  value,
  valueClassName = "font-mono text-[22px] font-medium tabular-nums",
  valueTitle,
}: StatCardProps) {
  return (
    // Below 360px the three stats become full-width rows (label + value on one
    // line) so long Arabic labels and tool names never get clipped.
    <div className="flex min-w-0 flex-row items-center justify-between gap-2 px-5 py-4 min-[360px]:flex-col min-[360px]:items-start min-[360px]:justify-start min-[360px]:gap-1.5 sm:px-6 sm:py-5">
      <div className="flex min-w-0 items-center gap-1.5 text-ink-muted">
        <span className="shrink-0" aria-hidden="true">
          {icon}
        </span>
        <span className="text-[11.5px] font-medium leading-snug sm:text-xs">{label}</span>
      </div>
      <div
        className={`max-w-full truncate font-semibold leading-8 text-ink ${valueClassName}`}
        title={valueTitle ?? value}
      >
        {value}
      </div>
    </div>
  );
}

/**
 * Profile card: monogram avatar, inline-editable display name, meta line and
 * quick stats (saved prompts, favorites, most-used AI tool).
 */
export default function ProfileCard({
  dict,
  lang,
  profile,
  prompts,
  onRename,
}: ProfileCardProps) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(profile.name);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (editing) {
      inputRef.current?.focus();
      inputRef.current?.select();
    }
  }, [editing]);

  const stats = useMemo(() => {
    const favorites = prompts.filter((prompt) => prompt.favorite).length;

    const counts = new Map<ToolId, number>();
    for (const prompt of prompts) {
      counts.set(prompt.tool, (counts.get(prompt.tool) ?? 0) + 1);
    }

    let topTool: ToolId | null = null;
    let topCount = 0;
    for (const id of TOOL_IDS) {
      const count = counts.get(id) ?? 0;
      if (count > topCount) {
        topCount = count;
        topTool = id;
      }
    }

    return { favorites, topTool, total: prompts.length };
  }, [prompts]);

  function startEditing() {
    setDraft(profile.name);
    setEditing(true);
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const nextName = draft.trim();
    if (nextName && nextName !== profile.name) {
      onRename(nextName);
    }
    setEditing(false);
  }

  const initials = getInitials(profile.name);
  const TopToolIcon = stats.topTool ? TOOL_ICONS[stats.topTool] : null;

  return (
    <section
      aria-labelledby="profile-title"
      className="surface flex h-full flex-col overflow-hidden"
    >
      <div className="flex flex-1 flex-col px-6 py-6 sm:px-8 sm:py-8">
        <div className="flex items-start gap-4 sm:gap-5">
          <div
            className="brand-mark h-14 w-14 text-lg font-semibold sm:h-16 sm:w-16 sm:text-xl"
            aria-hidden="true"
          >
            {initials || <User size={20} />}
          </div>

          <div className="min-w-0 flex-1">
            <p className="kicker">
              01 · {dict.profile.title}
            </p>

            {editing ? (
              <form
                onSubmit={handleSubmit}
                className="mt-2.5 flex max-w-md flex-col gap-2 sm:flex-row sm:items-center"
              >
                <label htmlFor="profile-name" className="sr-only">
                  {dict.profile.nameLabel}
                </label>
                <input
                  ref={inputRef}
                  id="profile-name"
                  type="text"
                  maxLength={40}
                  value={draft}
                  onChange={(event) => setDraft(event.target.value)}
                  onKeyDown={(event) => {
                    if (event.key === "Escape") setEditing(false);
                  }}
                  placeholder={dict.profile.namePlaceholder}
                  className="field min-w-0 flex-1 px-3.5 py-2 text-[15px] font-normal"
                />
                <div className="flex items-center gap-1.5">
                  <button
                    type="submit"
                    disabled={!draft.trim()}
                    className="icon-btn grid h-10 w-10 place-items-center text-[var(--accent)]"
                    aria-label={dict.profile.saveName}
                    title={dict.profile.saveName}
                  >
                    <Check size={17} aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setEditing(false)}
                    className="icon-btn grid h-10 w-10 place-items-center"
                    aria-label={dict.actions.cancel}
                    title={dict.actions.cancel}
                  >
                    <X size={16} aria-hidden="true" />
                  </button>
                </div>
              </form>
            ) : (
              <>
                <div className="mt-1.5 flex items-start gap-2">
                  <h2
                    id="profile-title"
                    dir="auto"
                    className="min-w-0 text-2xl font-bold leading-snug tracking-tight text-ink [overflow-wrap:anywhere] rtl:tracking-normal sm:text-[30px]"
                  >
                    {profile.name}
                  </h2>
                  <button
                    type="button"
                    onClick={startEditing}
                    className="icon-btn mt-0.5 grid h-9 w-9 shrink-0 place-items-center"
                    aria-label={dict.profile.editName}
                    title={dict.profile.editName}
                  >
                    <Pencil size={14} aria-hidden="true" />
                  </button>
                </div>
                <p className="mt-1.5 text-[13.5px] font-normal leading-relaxed text-ink-soft">
                  {dict.profile.subtitle}
                </p>
              </>
            )}

            <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 text-[12px] font-medium text-ink-soft">
              <span className="inline-flex items-center gap-1.5">
                <Lock size={12} className="text-accent" aria-hidden="true" />
                {dict.profile.localBadge}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CalendarDays size={12} aria-hidden="true" />
                <span>
                  {dict.profile.memberSince}{" "}
                  {formatMonthYear(profile.joinedAt, lang)}
                </span>
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Quick stats */}
      <div className="profile-stats mt-auto">
        <StatCard
          icon={<Bookmark size={13} />}
          label={dict.profile.statSaved}
          value={String(stats.total)}
        />
        <StatCard
          icon={<Star size={13} />}
          label={dict.profile.statFavorites}
          value={String(stats.favorites)}
        />
        <StatCard
          icon={TopToolIcon ? <TopToolIcon size={13} /> : <Layers size={13} />}
          label={dict.profile.statTopTool}
          value={
            stats.topTool ? dict.tools[stats.topTool] : dict.profile.statTopToolEmpty
          }
          valueClassName="text-[15px] font-semibold leading-8 tracking-tight rtl:tracking-normal sm:text-base sm:leading-8"
          valueTitle={stats.topTool ? dict.tools[stats.topTool] : undefined}
        />
      </div>
    </section>
  );
}

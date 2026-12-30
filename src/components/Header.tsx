"use client";

import {
  FolderOpen,
  Languages,
  Moon,
  Sparkles,
  Sun,
  WandSparkles,
} from "lucide-react";
import type { Dictionary } from "@/lib/i18n";
import type { Theme } from "@/types/prompt";

export type AppView = "generator" | "profile";

interface HeaderProps {
  dict: Dictionary;
  theme: Theme;
  view: AppView;
  /** Number of saved prompts shown as a badge on the vault tab. */
  savedCount: number;
  onNavigate: (view: AppView) => void;
  onToggleTheme: () => void;
  onToggleLanguage: () => void;
}

/** Refined editorial masthead: sticky hairline bar, nestled navigation, language & theme. */
export default function Header({
  dict,
  theme,
  view,
  savedCount,
  onNavigate,
  onToggleTheme,
  onToggleLanguage,
}: HeaderProps) {
  const isDark = theme === "dark";

  const themeSwitch = (
    <button
      type="button"
      role="switch"
      aria-checked={isDark}
      aria-label={isDark ? dict.theme.switchToLight : dict.theme.switchToDark}
      title={isDark ? dict.theme.switchToLight : dict.theme.switchToDark}
      onClick={onToggleTheme}
      className="theme-switch"
    >
      <span className="theme-thumb" aria-hidden="true">
        {isDark ? <Moon size={12} /> : <Sun size={12} />}
      </span>
    </button>
  );

  const languageButton = (
    <button
      type="button"
      onClick={onToggleLanguage}
      aria-label={dict.language.switchLabel}
      title={dict.language.switchLabel}
      className="btn flex h-9 min-w-9 shrink-0 items-center justify-center gap-1.5 rounded-full px-3 text-xs sm:px-3.5"
    >
      <Languages size={14} className="hidden sm:block" aria-hidden="true" />
      {/* On narrow phones only a short code is shown so the brand stays on one line. */}
      <span className="sm:hidden" aria-hidden="true">
        {dict.language.short}
      </span>
      <span className="hidden sm:inline">{dict.language.other}</span>
    </button>
  );

  const navButtonClass =
    "nav-tab relative flex flex-1 items-center justify-center gap-2 px-3 py-2 text-[13px] lg:flex-none lg:px-5";

  return (
    <header className="sticky top-0 z-40 -mx-4 mb-8 border-b border-line bg-[var(--bg)] px-4 sm:-mx-6 sm:mb-10 sm:px-6 lg:-mx-8 lg:px-8">
      <div className="flex flex-col gap-3 py-3.5 lg:grid lg:grid-cols-[1fr_auto_1fr] lg:items-center lg:gap-6 lg:py-4">
        {/* Brand + mobile controls */}
        <div className="flex min-w-0 items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => onNavigate("generator")}
            className="flex min-w-0 items-center gap-2.5 rounded-[10px] text-start sm:gap-3"
            aria-label={dict.brand.name}
          >
            <span className="brand-mark h-9 w-9 sm:h-10 sm:w-10" aria-hidden="true">
              <Sparkles size={18} strokeWidth={1.9} />
            </span>
            <span className="min-w-0">
              <span className="block text-[14px] font-bold leading-tight tracking-tight text-ink rtl:tracking-normal sm:text-[17px]">
                {dict.brand.name}
              </span>
              <span className="mt-0.5 hidden truncate font-mono text-[10px] font-medium uppercase tracking-[0.14em] text-ink-muted rtl:font-sans rtl:tracking-normal sm:block">
                {dict.brand.tagline}
              </span>
            </span>
          </button>

          <div className="flex items-center gap-2 lg:hidden">
            {languageButton}
            {themeSwitch}
          </div>
        </div>

        {/* Quiet capsule navigation */}
        <nav
          aria-label={dict.nav.aria}
          className="flex items-stretch justify-center gap-1 border-t border-line pt-3 lg:border-t-0 lg:pt-0"
        >
          <button
            type="button"
            onClick={() => onNavigate("generator")}
            aria-current={view === "generator" ? "page" : undefined}
            className={navButtonClass}
          >
            <WandSparkles size={15} aria-hidden="true" />
            <span>{dict.nav.generator}</span>
          </button>
          <button
            type="button"
            onClick={() => onNavigate("profile")}
            aria-current={view === "profile" ? "page" : undefined}
            className={navButtonClass}
          >
            <FolderOpen size={15} aria-hidden="true" />
            <span>{dict.nav.vault}</span>
            <span className="nav-badge">{savedCount}</span>
          </button>
        </nav>

        {/* Desktop controls */}
        <div className="hidden items-center justify-end gap-2 lg:flex">
          {languageButton}
          {themeSwitch}
        </div>
      </div>
    </header>
  );
}

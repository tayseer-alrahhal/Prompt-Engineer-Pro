import type { Language } from "@/types/prompt";

const LOCALES: Record<Language, string> = {
  en: "en-US",
  // Latin digits + Gregorian calendar keep numbers consistent across the UI.
  ar: "ar-u-nu-latn",
};

/** "26 Dec 2026" style date used on cards and exported text files. */
export function formatDate(timestamp: number, language: Language): string {
  try {
    return new Intl.DateTimeFormat(LOCALES[language], {
      day: "numeric",
      month: "short",
      year: "numeric",
    }).format(new Date(timestamp));
  } catch {
    return new Date(timestamp).toISOString().slice(0, 10);
  }
}

/** "December 2026" used for "Member since". */
export function formatMonthYear(timestamp: number, language: Language): string {
  try {
    return new Intl.DateTimeFormat(LOCALES[language], {
      month: "long",
      year: "numeric",
    }).format(new Date(timestamp));
  } catch {
    return new Date(timestamp).toISOString().slice(0, 7);
  }
}

/** File-system friendly timestamp: 2026-12-30. */
export function fileDateStamp(date = new Date()): string {
  return date.toISOString().slice(0, 10);
}

/** Up to two initials for the avatar bubble. */
export function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

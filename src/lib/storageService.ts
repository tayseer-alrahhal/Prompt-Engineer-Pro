import type {
  AppSettings,
  Language,
  SavedPrompt,
  SavedPromptPatch,
  Theme,
  UserProfile,
} from "@/types/prompt";
import { createId } from "./engine";
import { createSeedLibrary } from "./seed";

/**
 * Versioned localStorage keys. The inline bootstrap script in
 * `src/app/layout.tsx` reads `pep.v1.settings` before paint, so keep the
 * name in sync if you ever change it.
 */
export const STORAGE_KEYS = {
  settings: "pep.v1.settings",
  profile: "pep.v1.profile",
  prompts: "pep.v1.prompts",
} as const;

export interface StorageSnapshot {
  profile: UserProfile;
  settings: AppSettings;
  prompts: SavedPrompt[];
}

/**
 * The only contract the UI knows about.
 *
 * Every method is async on purpose: swapping `LocalStorageService` for a
 * Firebase/Supabase-backed implementation requires no changes in components.
 */
export interface StorageService {
  /** Reads everything, seeds the sample library on first run, and returns it. */
  load(): Promise<StorageSnapshot>;
  saveSettings(settings: AppSettings): Promise<void>;
  saveProfile(profile: UserProfile): Promise<void>;
  addPrompt(prompt: SavedPrompt): Promise<SavedPrompt[]>;
  updatePrompt(id: string, patch: SavedPromptPatch): Promise<SavedPrompt[]>;
  deletePrompt(id: string): Promise<SavedPrompt[]>;
}

/** Arabic RTL is the product default; English and dark mode are opt-in. */
export const DEFAULT_SETTINGS: AppSettings = {
  theme: "light",
  language: "ar",
};

export const DEFAULT_PROFILE: UserProfile = {
  name: "مبدع البرومبتات",
  joinedAt: Date.now(),
};

/* ------------------------------------------------------------------ */
/* localStorage implementation                                         */
/* ------------------------------------------------------------------ */

export class LocalStorageService implements StorageService {
  constructor(private readonly storage: Storage) {}

  async load(): Promise<StorageSnapshot> {
    const settings = this.readSettings();
    const profile = this.readProfile();

    let prompts: SavedPrompt[];
    const rawPrompts = this.storage.getItem(STORAGE_KEYS.prompts);
    if (rawPrompts === null) {
      // Very first visit: seed one realistic sample session.
      prompts = createSeedLibrary();
      this.write(STORAGE_KEYS.prompts, prompts);
    } else {
      prompts = this.parseArray<SavedPrompt>(rawPrompts);
    }

    return { profile, settings, prompts };
  }

  async saveSettings(settings: AppSettings): Promise<void> {
    this.write(STORAGE_KEYS.settings, settings);
  }

  async saveProfile(profile: UserProfile): Promise<void> {
    this.write(STORAGE_KEYS.profile, profile);
  }

  async addPrompt(prompt: SavedPrompt): Promise<SavedPrompt[]> {
    const prompts = this.readPrompts();
    // Newest first; ignore duplicate ids defensively.
    const next = [prompt, ...prompts.filter((item) => item.id !== prompt.id)];
    this.write(STORAGE_KEYS.prompts, next);
    return next;
  }

  async updatePrompt(
    id: string,
    patch: SavedPromptPatch,
  ): Promise<SavedPrompt[]> {
    const prompts = this.readPrompts();
    const next = prompts.map((prompt) =>
      prompt.id === id
        ? { ...prompt, ...patch, updatedAt: Date.now() }
        : prompt,
    );
    this.write(STORAGE_KEYS.prompts, next);
    return next;
  }

  async deletePrompt(id: string): Promise<SavedPrompt[]> {
    const next = this.readPrompts().filter((prompt) => prompt.id !== id);
    this.write(STORAGE_KEYS.prompts, next);
    return next;
  }

  /* ------------------------- private helpers ------------------------ */

  private readPrompts(): SavedPrompt[] {
    return this.parseArray<SavedPrompt>(
      this.storage.getItem(STORAGE_KEYS.prompts),
    );
  }

  private readSettings(): AppSettings {
    const raw = this.safeGet<Partial<AppSettings>>(STORAGE_KEYS.settings);
    const theme: Theme = raw?.theme === "dark" ? "dark" : "light";
    const language: Language = raw?.language === "en" ? "en" : "ar";
    return { theme, language };
  }

  private readProfile(): UserProfile {
    const raw = this.safeGet<Partial<UserProfile>>(STORAGE_KEYS.profile);
    // Only name + joinedAt are kept. Any legacy `geminiApiKey` saved by an
    // older BYOK build is never read into state and is purged from storage
    // immediately so the secret does not linger in localStorage.
    const profile: UserProfile = {
      name:
        typeof raw?.name === "string" && raw.name.trim()
          ? raw.name.trim()
          : DEFAULT_PROFILE.name,
      joinedAt:
        typeof raw?.joinedAt === "number" ? raw.joinedAt : Date.now(),
    };
    if (raw && "geminiApiKey" in raw) {
      this.write(STORAGE_KEYS.profile, profile);
    }
    return profile;
  }

  private safeGet<T>(key: string): T | null {
    try {
      const raw = this.storage.getItem(key);
      return raw ? (JSON.parse(raw) as T) : null;
    } catch {
      return null;
    }
  }

  private parseArray<T>(raw: string | null): T[] {
    if (!raw) return [];
    try {
      const parsed: unknown = JSON.parse(raw);
      return Array.isArray(parsed) ? (parsed as T[]) : [];
    } catch {
      return [];
    }
  }

  private write(key: string, value: unknown): void {
    try {
      this.storage.setItem(key, JSON.stringify(value));
    } catch {
      // Storage may be full or blocked (private mode). The UI keeps working
      // in memory for the current session.
    }
  }
}

/* ------------------------------------------------------------------ */
/* Factory                                                             */
/* ------------------------------------------------------------------ */

let instance: StorageService | null = null;

/**
 * Returns the active storage implementation.
 * To move to a hosted backend, implement `StorageService` on top of
 * Supabase/Firebase and return that instance here instead.
 */
export function getStorageService(): StorageService {
  if (!instance) {
    instance = new LocalStorageService(window.localStorage);
  }
  return instance;
}

/** Builds a new saved-prompt record with sensible defaults. */
export function createSavedPrompt(
  fields: Omit<SavedPrompt, "id" | "notes" | "favorite" | "createdAt" | "updatedAt">,
): SavedPrompt {
  const now = Date.now();
  return {
    ...fields,
    id: createId("saved"),
    notes: "",
    favorite: false,
    createdAt: now,
    updatedAt: now,
  };
}

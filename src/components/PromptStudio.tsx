"use client";

import { Sparkles } from "lucide-react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { AiGenerationError, requestPromptSet } from "@/lib/aiService";
import { copyToClipboard } from "@/lib/clipboard";
import { buildSavedTitle, createId } from "@/lib/engine";
import {
  buildExportJson,
  buildExportText,
  downloadTextFile,
  exportFilename,
} from "@/lib/exportLibrary";
import { getDictionary } from "@/lib/i18n";
import {
  DEFAULT_PROFILE,
  DEFAULT_SETTINGS,
  createSavedPrompt,
  getStorageService,
  type StorageService,
} from "@/lib/storageService";
import type {
  AiErrorCode,
  AppSettings,
  GeneratedPromptSet,
  GeneratedSection,
  PromptInput,
  SavedPrompt,
  SavedPromptPatch,
  SectionId,
  UserProfile,
} from "@/types/prompt";
import GeneratorForm, { type GenerationError } from "./GeneratorForm";
import Header, { type AppView } from "./Header";
import Hero from "./Hero";
import OutputDashboard from "./OutputDashboard";
import ProfileView from "./ProfileView";
import Toasts, { type ToastItem, type ToastTone } from "./ui/Toasts";

/**
 * Milliseconds after which the loading panel advances to the next stage while
 * Gemini is still working. The last stage stays visible until the request ends.
 */
const STAGE_ADVANCE_MS = [1100, 2600, 5000];

/** Applies theme, language and direction to the <html> element. */
function applyDocumentSettings(settings: AppSettings): void {
  const root = document.documentElement;
  root.classList.toggle("dark", settings.theme === "dark");
  root.lang = settings.language;
  root.dir = settings.language === "ar" ? "rtl" : "ltr";
}

/**
 * Top-level client shell. It owns all persisted state (settings, profile,
 * saved prompts, the latest generation run) and passes plain callbacks down.
 * UI components never touch localStorage directly — only the StorageService.
 */
export default function PromptStudio() {
  const [ready, setReady] = useState(false);
  const [view, setView] = useState<AppView>("generator");
  const [settings, setSettings] = useState<AppSettings>(DEFAULT_SETTINGS);
  const [profile, setProfile] = useState<UserProfile>(DEFAULT_PROFILE);
  const [prompts, setPrompts] = useState<SavedPrompt[]>([]);
  const [result, setResult] = useState<GeneratedPromptSet | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [stageIndex, setStageIndex] = useState(0);
  const [aiError, setAiError] = useState<GenerationError | null>(null);
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  const storageRef = useRef<StorageService | null>(null);
  const mountedRef = useRef(true);
  const requestIdRef = useRef(0);
  const stageTimersRef = useRef<number[]>([]);

  const dict = useMemo(() => getDictionary(settings.language), [settings.language]);

  function clearStageTimers() {
    stageTimersRef.current.forEach((id) => window.clearTimeout(id));
    stageTimersRef.current = [];
  }

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      requestIdRef.current += 1;
      stageTimersRef.current.forEach((id) => window.clearTimeout(id));
      stageTimersRef.current = [];
    };
  }, []);

  /* ------------------------------ Boot ------------------------------- */
  useEffect(() => {
    let cancelled = false;
    const storage = getStorageService();
    storageRef.current = storage;

    storage
      .load()
      .then((snapshot) => {
        if (cancelled) return;
        applyDocumentSettings(snapshot.settings);
        setSettings(snapshot.settings);
        setProfile(snapshot.profile);
        setPrompts(snapshot.prompts);
        setReady(true);
      })
      .catch(() => {
        if (!cancelled) setReady(true);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  /* ------------------------------ Toasts ----------------------------- */
  const dismissToast = useCallback((id: string) => {
    setToasts((previous) => previous.filter((toast) => toast.id !== id));
  }, []);

  const pushToast = useCallback((message: string, tone: ToastTone = "success") => {
    const id = createId("toast");
    // Keep at most three stacked at once.
    setToasts((previous) => [...previous.slice(-2), { id, message, tone }]);
    window.setTimeout(() => {
      setToasts((previous) => previous.filter((toast) => toast.id !== id));
    }, 4200);
  }, []);

  /* --------------------------- Settings ------------------------------ */
  function handleToggleTheme() {
    const next: AppSettings = {
      ...settings,
      theme: settings.theme === "light" ? "dark" : "light",
    };
    setSettings(next);
    applyDocumentSettings(next);
    void storageRef.current?.saveSettings(next);
  }

  function handleToggleLanguage() {
    const next: AppSettings = {
      ...settings,
      language: settings.language === "en" ? "ar" : "en",
    };
    setSettings(next);
    applyDocumentSettings(next);
    void storageRef.current?.saveSettings(next);
  }

  function handleNavigate(next: AppView) {
    if (next === view) {
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }
    setView(next);
    window.scrollTo({ top: 0, behavior: "auto" });
  }

  /* --------------------------- Generation ---------------------------- */
  async function handleGenerate(input: PromptInput) {
    if (isGenerating) return;

    const runId = requestIdRef.current + 1;
    requestIdRef.current = runId;

    setAiError(null);
    setIsGenerating(true);
    setStageIndex(0);

    // Advance the staged status while the real Gemini request is in flight.
    clearStageTimers();
    stageTimersRef.current = STAGE_ADVANCE_MS.map((delay, index) =>
      window.setTimeout(() => {
        if (mountedRef.current && requestIdRef.current === runId) {
          setStageIndex(index + 1);
        }
      }, delay),
    );

    try {
      const generated = await requestPromptSet(input);
      if (!mountedRef.current || requestIdRef.current !== runId) return;

      setResult(generated);
      pushToast(dict.toasts.generated, "success");

      // Bring the fresh result into view once React has painted it.
      window.setTimeout(() => {
        document
          .getElementById("dashboard")
          ?.scrollIntoView({ behavior: "smooth", block: "start" });
      }, 120);
    } catch (error) {
      if (!mountedRef.current || requestIdRef.current !== runId) return;
      const code: AiErrorCode =
        error instanceof AiGenerationError ? error.code : "unknown";
      const message = dict.aiErrors[code] ?? dict.aiErrors.unknown;
      setAiError({ code, message });
      pushToast(message, "error");
    } finally {
      clearStageTimers();
      if (mountedRef.current && requestIdRef.current === runId) {
        setIsGenerating(false);
        setStageIndex(0);
      }
    }
  }

  /* ----------------------------- Copy -------------------------------- */
  const handleCopyText = useCallback(
    async (text: string, successMessage: string): Promise<boolean> => {
      const ok = await copyToClipboard(text);
      pushToast(
        ok ? successMessage : dict.toasts.copyFailed,
        ok ? "success" : "error",
      );
      return ok;
    },
    [dict, pushToast],
  );

  /* ------------------------ Saving from results ---------------------- */
  const isSectionSaved = useCallback(
    (sectionId: SectionId) =>
      Boolean(result) &&
      prompts.some(
        (prompt) =>
          prompt.sourceResultId === result?.id &&
          prompt.kind === "single" &&
          prompt.sourceSectionId === sectionId,
      ),
    [prompts, result],
  );

  const isSessionSaved = useMemo(
    () =>
      Boolean(result) &&
      prompts.some(
        (prompt) =>
          prompt.sourceResultId === result?.id && prompt.kind === "session",
      ),
    [prompts, result],
  );

  async function handleSaveSection(section: GeneratedSection) {
    const storage = storageRef.current;
    if (!storage || !result || isSectionSaved(section.id)) return;

    const saved = createSavedPrompt({
      title: buildSavedTitle(
        result.language,
        result.input.idea,
        dict.sections[section.id],
      ),
      tool: result.input.tool,
      outputType: result.input.outputType,
      tone: result.input.tone,
      idea: result.input.idea,
      language: result.language,
      kind: "single",
      sections: [
        { id: section.id, title: section.title, content: section.content },
      ],
      systemPrompt: result.systemPrompt,
      sourceResultId: result.id,
      sourceSectionId: section.id,
    });

    const next = await storage.addPrompt(saved);
    if (!mountedRef.current) return;
    setPrompts(next);
    pushToast(dict.toasts.savedSection(dict.sections[section.id]));
  }

  async function handleSaveSession() {
    const storage = storageRef.current;
    if (!storage || !result || isSessionSaved) return;

    const saved = createSavedPrompt({
      title: buildSavedTitle(result.language, result.input.idea),
      tool: result.input.tool,
      outputType: result.input.outputType,
      tone: result.input.tone,
      idea: result.input.idea,
      language: result.language,
      kind: "session",
      sections: result.sections.map((section) => ({
        id: section.id,
        title: section.title,
        content: section.content,
      })),
      systemPrompt: result.systemPrompt,
      sourceResultId: result.id,
    });

    const next = await storage.addPrompt(saved);
    if (!mountedRef.current) return;
    setPrompts(next);
    pushToast(dict.toasts.savedSession);
  }

  /* --------------------------- Vault actions ------------------------- */
  async function handleRenameProfile(name: string) {
    const storage = storageRef.current;
    if (!storage) return;
    const next = { ...profile, name };
    setProfile(next);
    await storage.saveProfile(next);
    pushToast(dict.toasts.profileSaved);
  }

  async function handleToggleFavorite(id: string) {
    const storage = storageRef.current;
    const target = prompts.find((prompt) => prompt.id === id);
    if (!storage || !target) return;

    const nextFavorite = !target.favorite;
    const next = await storage.updatePrompt(id, { favorite: nextFavorite });
    if (!mountedRef.current) return;
    setPrompts(next);
    pushToast(
      nextFavorite ? dict.toasts.favoriteAdded : dict.toasts.favoriteRemoved,
      nextFavorite ? "success" : "info",
    );
  }

  async function handleUpdatePrompt(id: string, patch: SavedPromptPatch) {
    const storage = storageRef.current;
    if (!storage) return;
    const next = await storage.updatePrompt(id, patch);
    if (!mountedRef.current) return;
    setPrompts(next);
    pushToast(dict.toasts.updated);
  }

  async function handleDeletePrompt(id: string) {
    const storage = storageRef.current;
    if (!storage) return;
    const next = await storage.deletePrompt(id);
    if (!mountedRef.current) return;
    setPrompts(next);
    pushToast(dict.toasts.deleted, "info");
  }

  function handleExport(format: "json" | "txt") {
    if (prompts.length === 0) {
      pushToast(dict.toasts.exportEmpty, "info");
      return;
    }
    const content =
      format === "json"
        ? buildExportJson(prompts)
        : buildExportText(prompts, settings.language);
    downloadTextFile(
      exportFilename(format),
      content,
      format === "json" ? "application/json" : "text/plain",
    );
    pushToast(dict.toasts.exported(format === "json" ? "JSON" : "TXT"));
  }

  /* ------------------------------ Render ----------------------------- */
  if (!ready) {
    return (
      <div className="grid min-h-dvh place-items-center">
        <div className="flex flex-col items-center gap-3">
          <span
            className="brand-mark h-14 w-14"
            aria-hidden="true"
          >
            <Sparkles size={24} />
          </span>
          <p className="font-mono text-[11px] font-bold uppercase tracking-[0.16em] text-ink-soft">
            Prompt Engineer Pro
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-dvh">
      <a
        href="#main-content"
        className="btn sr-only px-4 py-2 text-sm focus:not-sr-only focus:fixed focus:start-4 focus:top-4 focus:z-[130]"
      >
        {dict.nav.generator}
      </a>

      <div className="mx-auto w-full max-w-6xl px-4 py-4 sm:px-6 sm:py-6 lg:px-8">
        <Header
          dict={dict}
          theme={settings.theme}
          view={view}
          savedCount={prompts.length}
          onNavigate={handleNavigate}
          onToggleTheme={handleToggleTheme}
          onToggleLanguage={handleToggleLanguage}
        />

        <main id="main-content">
          {/* Generator stays mounted so the brief survives a trip to the vault. */}
          <div className={view === "generator" ? "space-y-6 sm:space-y-8" : "hidden"}>
            <Hero dict={dict} />
            <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[minmax(0,420px)_minmax(0,1fr)] lg:gap-7 xl:grid-cols-[minmax(0,450px)_minmax(0,1fr)] xl:gap-8">
              <GeneratorForm
                dict={dict}
                language={settings.language}
                isLoading={isGenerating}
                stageIndex={stageIndex}
                aiError={aiError}
                onGenerate={handleGenerate}
              />
              <OutputDashboard
                dict={dict}
                result={result}
                isSectionSaved={isSectionSaved}
                isSessionSaved={isSessionSaved}
                onCopy={handleCopyText}
                onSaveSection={handleSaveSection}
                onSaveSession={handleSaveSession}
              />
            </div>
          </div>

          <div className={view === "profile" ? "block" : "hidden"}>
            <ProfileView
              dict={dict}
              lang={settings.language}
              profile={profile}
              prompts={prompts}
              onRenameProfile={handleRenameProfile}
              onToggleFavorite={handleToggleFavorite}
              onUpdatePrompt={handleUpdatePrompt}
              onDeletePrompt={handleDeletePrompt}
              onCopy={handleCopyText}
              onExport={handleExport}
              onGoToGenerator={() => handleNavigate("generator")}
            />
          </div>
        </main>

        <footer className="mt-12 flex flex-col items-center justify-between gap-1.5 border-t-[3px] border-[var(--hard-border)] pb-3 pt-5 text-center text-[11.5px] font-medium text-ink-soft sm:mt-14 sm:flex-row sm:text-start">
          <span>{dict.footer.note}</span>
          <span className="font-mono text-[10.5px] font-bold uppercase tracking-[0.08em] rtl:font-sans rtl:tracking-normal">
            {dict.footer.madeWith}
          </span>
        </footer>
      </div>

      <Toasts toasts={toasts} onDismiss={dismissToast} />
    </div>
  );
}

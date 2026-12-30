"use client";

import {
  AlertCircle,
  Check,
  Lightbulb,
  Loader2,
  Lock,
  Sparkles,
} from "lucide-react";
import { useRef, useState, type FormEvent } from "react";
import { EXAMPLES } from "@/lib/engine";
import type { Dictionary } from "@/lib/i18n";
import {
  OUTPUT_TYPE_IDS,
  TONE_IDS,
  TOOL_IDS,
  type AiErrorCode,
  type Language,
  type OutputTypeId,
  type PromptInput,
  type ToneId,
  type ToolId,
} from "@/types/prompt";
import { OUTPUT_ICONS, TOOL_ICONS } from "./iconMaps";

/** Generation failure surfaced by the parent (rate limit, timeout, …). */
export interface GenerationError {
  code: AiErrorCode;
  message: string;
}

interface GeneratorFormProps {
  dict: Dictionary;
  language: Language;
  isLoading: boolean;
  /** Index of the currently displayed loading stage (0-based). */
  stageIndex: number;
  /** Failure from the last generation attempt, if any. */
  aiError: GenerationError | null;
  onGenerate: (input: PromptInput) => void;
}

const INITIAL_FORM: PromptInput = {
  idea: "",
  tool: "chatgpt",
  outputType: "text",
  audience: "",
  tone: "professional",
  constraints: "",
};

/**
 * The prompt brief: idea, target tool, output type, audience, tone and
 * constraints. All fields are controlled and disabled while generating.
 */
export default function GeneratorForm({
  dict,
  language,
  isLoading,
  stageIndex,
  aiError,
  onGenerate,
}: GeneratorFormProps) {
  const [form, setForm] = useState<PromptInput>(INITIAL_FORM);
  const [error, setError] = useState<string | null>(null);
  const [errorPulse, setErrorPulse] = useState(0);
  const [activeExample, setActiveExample] = useState<number | null>(null);
  const ideaRef = useRef<HTMLTextAreaElement>(null);

  const examples = EXAMPLES[language];
  const stages = dict.form.stages;
  const currentStage = Math.min(stageIndex, stages.length - 1);

  /** Updates one field and clears the "example applied" highlight. */
  function update<K extends keyof PromptInput>(key: K, value: PromptInput[K]) {
    setActiveExample(null);
    setForm((previous) => ({ ...previous, [key]: value }));
    if (key === "idea" && error) setError(null);
  }

  function applyExample(index: number) {
    const example = examples[index];
    if (!example) return;
    setForm({ ...example.input });
    setActiveExample(index);
    setError(null);
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (isLoading) return;

    if (form.idea.trim().length < 3) {
      setError(dict.form.ideaRequired);
      setErrorPulse((value) => value + 1);
      ideaRef.current?.focus();
      return;
    }

    setError(null);
    onGenerate({
      idea: form.idea.trim(),
      tool: form.tool,
      outputType: form.outputType,
      audience: form.audience.trim(),
      tone: form.tone,
      constraints: form.constraints.trim(),
    });
  }

  const labelClass = "mb-2 flex items-center gap-1.5 text-[13px] font-semibold text-ink";
  const optionalTag = (
    <span className="text-[11px] font-normal text-ink-muted">
      ({dict.common.optional})
    </span>
  );
  const pillClass =
    "pill flex items-center gap-1.5 px-3.5 py-2 text-[13px]";

  return (
    <section aria-labelledby="brief-title" className="surface min-w-0 overflow-hidden">
      {/* Card header */}
      <div className="px-6 pt-7 sm:px-8 sm:pt-8">
        <span className="kicker" aria-hidden="true">
          01
        </span>
        <h2
          id="brief-title"
          className="mt-2 text-[22px] font-bold tracking-tight text-ink rtl:tracking-normal sm:text-2xl"
        >
          {dict.form.title}
        </h2>
        <p className="mt-2 text-[13.5px] font-normal leading-relaxed text-ink-soft sm:text-sm">
          {dict.form.subtitle}
        </p>
      </div>

      <form onSubmit={handleSubmit} noValidate className="px-6 pb-7 pt-7 sm:px-8 sm:pb-8 sm:pt-8">
        <fieldset
          disabled={isLoading}
          className="m-0 min-w-0 space-y-7 border-0 p-0"
        >
          {/* Example presets */}
          <div className="flex flex-wrap items-center gap-2">
            <span className="me-1 inline-flex items-center gap-1.5 text-xs font-semibold text-ink-soft">
              <Lightbulb size={14} className="text-accent" aria-hidden="true" />
              {dict.form.examplesLabel}
            </span>
            {examples.map((example, index) => (
              <button
                key={example.label}
                type="button"
                aria-pressed={activeExample === index}
                onClick={() => applyExample(index)}
                className="pill px-3 py-1.5 text-xs"
              >
                {example.label}
              </button>
            ))}
          </div>

          {/* 1. Idea */}
          <div>
            <div className="flex items-center justify-between gap-3">
              <label htmlFor="idea" className={labelClass}>
                {dict.form.ideaLabel}
                <span className="text-danger" aria-hidden="true">
                  *
                </span>
              </label>
              <span
                dir="ltr"
                className="mb-2 font-mono text-[11px] font-medium tabular-nums text-ink-muted"
                aria-hidden="true"
              >
                {form.idea.length} / 1200
              </span>
            </div>
            <textarea
              ref={ideaRef}
              id="idea"
              name="idea"
              rows={4}
              maxLength={1200}
              value={form.idea}
              onChange={(event) => update("idea", event.target.value)}
              placeholder={dict.form.ideaPlaceholder}
              aria-invalid={error ? true : undefined}
              aria-describedby={error ? "idea-error" : undefined}
              className="field min-h-[136px] resize-y px-4 py-3 text-[15px] font-normal leading-relaxed"
            />
            {error && (
              <p
                key={errorPulse}
                id="idea-error"
                role="alert"
                className="mt-2 flex animate-shake items-center gap-1.5 text-[12.5px] font-medium text-danger"
              >
                <AlertCircle size={14} aria-hidden="true" />
                {error}
              </p>
            )}
          </div>

          {/* 2. Target AI tool */}
          <div>
            <p id="tool-label" className={labelClass}>
              {dict.form.toolLabel}
            </p>
            <div
              role="group"
              aria-labelledby="tool-label"
              className="flex flex-wrap gap-2"
            >
              {TOOL_IDS.map((id: ToolId) => {
                const Icon = TOOL_ICONS[id];
                const active = form.tool === id;
                return (
                  <button
                    key={id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => update("tool", id)}
                    className={pillClass}
                  >
                    <Icon size={14} aria-hidden="true" />
                    <span>{dict.tools[id]}</span>
                    {active && (
                      <Check size={13} strokeWidth={2} aria-hidden="true" />
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {/* 3. Desired output */}
          <div>
            <p id="output-label" className={labelClass}>
              {dict.form.outputLabel}
            </p>
            <div
              role="group"
              aria-labelledby="output-label"
              className="flex flex-wrap gap-2"
            >
              {OUTPUT_TYPE_IDS.map((id: OutputTypeId) => {
                const Icon = OUTPUT_ICONS[id];
                const active = form.outputType === id;
                return (
                  <button
                    key={id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => update("outputType", id)}
                    className={pillClass}
                  >
                    <Icon size={14} aria-hidden="true" />
                    <span>{dict.outputs[id]}</span>
                    {active && (
                      <Check size={13} strokeWidth={2} aria-hidden="true" />
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {/* 4 & 5. Audience + Tone */}
          <div className="grid gap-6 md:grid-cols-2 md:gap-5">
            <div className="min-w-0">
              <label htmlFor="audience" className={labelClass}>
                {dict.form.audienceLabel} {optionalTag}
              </label>
              <input
                id="audience"
                name="audience"
                type="text"
                maxLength={160}
                value={form.audience}
                onChange={(event) => update("audience", event.target.value)}
                placeholder={dict.form.audiencePlaceholder}
                className="field px-4 py-2.5 text-[15px] font-normal"
              />
            </div>

            <div className="min-w-0">
              <p id="tone-label" className={labelClass}>
                {dict.form.toneLabel}
              </p>
              <div
                role="group"
                aria-labelledby="tone-label"
                className="flex flex-wrap gap-2"
              >
                {TONE_IDS.map((id: ToneId) => {
                  const active = form.tone === id;
                  return (
                    <button
                      key={id}
                      type="button"
                      aria-pressed={active}
                      onClick={() => update("tone", id)}
                      className={pillClass}
                    >
                      <span>{dict.tones[id]}</span>
                      {active && (
                        <Check size={13} strokeWidth={2} aria-hidden="true" />
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* 6. Constraints */}
          <div>
            <label htmlFor="constraints" className={labelClass}>
              {dict.form.constraintsLabel} {optionalTag}
            </label>
            <textarea
              id="constraints"
              name="constraints"
              rows={3}
              maxLength={500}
              value={form.constraints}
              onChange={(event) => update("constraints", event.target.value)}
              placeholder={dict.form.constraintsPlaceholder}
              className="field min-h-[92px] resize-y px-4 py-2.5 text-[15px] font-normal leading-relaxed"
            />
          </div>
        </fieldset>

        {/* Generation error */}
        {aiError && !isLoading && (
          <div
            role="alert"
            className="alert-error mt-6 flex animate-fade-in items-start gap-2.5 p-4 text-[13px] font-medium leading-relaxed"
          >
            <AlertCircle
              size={16}
              className="mt-0.5 shrink-0 text-[var(--alert-icon)]"
              aria-hidden="true"
            />
            <span>{aiError.message}</span>
          </div>
        )}

        {/* Loading status */}
        {isLoading && (
          <div
            role="status"
            aria-live="polite"
            className="status-box mt-6 animate-fade-in p-4 sm:p-5"
          >
            <div className="mb-3.5 flex items-center justify-between gap-3 text-[13px] font-medium text-ink">
              <span className="flex items-center gap-2">
                <Loader2
                  size={15}
                  className="animate-soft-spin text-accent"
                  aria-hidden="true"
                />
                {stages[currentStage]}
              </span>
              <span
                dir="ltr"
                className="shrink-0 font-mono text-[11px] font-medium tabular-nums text-ink-soft"
              >
                {currentStage + 1} / {stages.length}
              </span>
            </div>
            <div
              className="relative h-1.5 overflow-hidden rounded-full bg-[var(--bg-elevated)]"
              aria-hidden="true"
            >
              <span className="animate-bar absolute inset-y-0 start-0 w-1/3 rounded-full bg-accent" />
            </div>
          </div>
        )}

        {/* CTA */}
        <div className="mt-7 space-y-3.5">
          <button
            type="submit"
            disabled={isLoading}
            className="btn-primary flex w-full items-center justify-center gap-2.5 px-6 py-3.5 text-sm sm:text-[15px]"
          >
            {isLoading ? (
              <Loader2 size={17} className="animate-soft-spin" aria-hidden="true" />
            ) : (
              <Sparkles size={16} aria-hidden="true" />
            )}
            <span>{isLoading ? dict.form.submitting : dict.form.submit}</span>
          </button>
          <p className="flex items-start gap-2 text-xs font-normal leading-relaxed text-ink-soft">
            <Lock size={14} className="mt-0.5 shrink-0 text-accent" aria-hidden="true" />
            <span>{dict.form.privacyNote}</span>
          </p>
        </div>
      </form>
    </section>
  );
}

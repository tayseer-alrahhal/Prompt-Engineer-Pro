"use client";

import { Check, Pencil } from "lucide-react";
import { useEffect, useState, type FormEvent } from "react";
import type { Dictionary } from "@/lib/i18n";
import type { SavedPrompt, SavedPromptPatch } from "@/types/prompt";
import Modal, { ModalCloseButton } from "./ui/Modal";

interface EditPromptModalProps {
  prompt: SavedPrompt | null;
  dict: Dictionary;
  onClose: () => void;
  onSave: (id: string, patch: SavedPromptPatch) => void;
}

/** Modal for editing a saved prompt's title and notes. */
export default function EditPromptModal({
  prompt,
  dict,
  onClose,
  onSave,
}: EditPromptModalProps) {
  const [title, setTitle] = useState("");
  const [notes, setNotes] = useState("");

  // Load the selected prompt into the form whenever it changes.
  useEffect(() => {
    if (prompt) {
      setTitle(prompt.title);
      setNotes(prompt.notes);
    }
  }, [prompt]);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!prompt) return;
    const trimmedTitle = title.trim();
    if (!trimmedTitle) return;
    onSave(prompt.id, { title: trimmedTitle, notes: notes.trim() });
  }

  const labelClass = "mb-2 block text-[13px] font-bold text-ink";
  const canSave = title.trim().length > 0;

  return (
    <Modal
      open={Boolean(prompt)}
      onClose={onClose}
      labelledBy="edit-prompt-title"
      widthClass="sm:max-w-lg"
    >
      {prompt && (
        <form onSubmit={handleSubmit} className="flex min-h-0 flex-col">
          <header className="flex shrink-0 items-start gap-3 border-b-[3px] border-[var(--hard-border)] bg-[var(--bg-muted)] p-5 sm:p-6">
            <span
              className="icon-tile h-10 w-10"
              aria-hidden="true"
            >
              <Pencil size={17} />
            </span>
            <div className="min-w-0 flex-1">
              <h2
                id="edit-prompt-title"
                className="text-xl font-bold tracking-tight text-ink rtl:tracking-normal"
              >
                {dict.modal.editTitle}
              </h2>
              <p className="mt-1 text-[12.5px] font-medium leading-relaxed text-ink-soft">
                {dict.library.subtitle}
              </p>
            </div>
            <ModalCloseButton onClick={onClose} label={dict.actions.cancel} />
          </header>

          <div className="min-h-0 flex-1 space-y-5 overflow-y-auto px-5 py-4 sm:px-6">
            <div>
              <label htmlFor="edit-title" className={labelClass}>
                {dict.modal.titleLabel}
              </label>
              <input
                id="edit-title"
                type="text"
                maxLength={120}
                value={title}
                onChange={(event) => setTitle(event.target.value)}
                placeholder={dict.modal.titlePlaceholder}
                dir="auto"
                className="field px-3.5 py-2.5 text-[15px] font-medium"
                autoFocus
              />
            </div>
            <div>
              <label htmlFor="edit-notes" className={labelClass}>
                {dict.modal.notesLabel}
              </label>
              <textarea
                id="edit-notes"
                rows={4}
                maxLength={600}
                value={notes}
                onChange={(event) => setNotes(event.target.value)}
                placeholder={dict.modal.notesPlaceholder}
                dir="auto"
                className="field min-h-[116px] resize-y px-3.5 py-2.5 text-[15px] leading-relaxed"
              />
            </div>
          </div>

          <footer className="flex shrink-0 flex-col-reverse gap-2.5 border-t-[3px] border-[var(--hard-border)] bg-[var(--bg-muted)] p-5 sm:flex-row sm:justify-end sm:p-6">
            <button
              type="button"
              onClick={onClose}
              className="btn px-4 py-2.5 text-sm"
            >
              {dict.actions.cancel}
            </button>
            <button
              type="submit"
              disabled={!canSave}
              className="btn-primary flex items-center justify-center gap-2 px-5 py-2.5 text-sm"
            >
              <Check size={15} aria-hidden="true" />
              <span>{dict.modal.saveChanges}</span>
            </button>
          </footer>
        </form>
      )}
    </Modal>
  );
}

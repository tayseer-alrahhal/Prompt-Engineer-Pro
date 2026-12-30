"use client";

import { Trash2 } from "lucide-react";
import Modal from "./Modal";

interface ConfirmDialogProps {
  open: boolean;
  title: string;
  message: string;
  confirmLabel: string;
  cancelLabel: string;
  onConfirm: () => void;
  onCancel: () => void;
}

/** Confirmation dialog used before destructive actions. */
export default function ConfirmDialog({
  open,
  title,
  message,
  confirmLabel,
  cancelLabel,
  onConfirm,
  onCancel,
}: ConfirmDialogProps) {
  return (
    <Modal
      open={open}
      onClose={onCancel}
      labelledBy="confirm-dialog-title"
      widthClass="sm:max-w-md"
    >
      <div className="p-5 sm:p-6">
        <div className="flex items-start gap-3.5">
          <span
            className="icon-tile-danger h-11 w-11"
            aria-hidden="true"
          >
            <Trash2 size={19} />
          </span>
          <div className="min-w-0">
            <h2
              id="confirm-dialog-title"
              className="text-lg font-bold tracking-tight text-ink rtl:tracking-normal sm:text-xl"
            >
              {title}
            </h2>
            <p
              dir="auto"
              className="mt-2 text-sm font-medium leading-relaxed text-ink-soft [overflow-wrap:anywhere]"
            >
              {message}
            </p>
          </div>
        </div>

        <div className="mt-6 flex flex-col-reverse gap-2.5 border-t-2 border-[var(--hard-border)] pt-5 sm:flex-row sm:justify-end">
          <button
            type="button"
            onClick={onCancel}
            className="btn px-4 py-2.5 text-sm"
          >
            {cancelLabel}
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className="btn btn-danger px-4 py-2.5 text-sm"
          >
            <span className="flex items-center justify-center gap-2">
              <Trash2 size={14} />
              {confirmLabel}
            </span>
          </button>
        </div>
      </div>
    </Modal>
  );
}

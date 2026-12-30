"use client";

import { AlertCircle, CheckCircle2, Info, X } from "lucide-react";
import { useEffect, useState } from "react";
import { createPortal } from "react-dom";

export type ToastTone = "success" | "info" | "error";

export interface ToastItem {
  id: string;
  message: string;
  tone: ToastTone;
}

interface ToastsProps {
  toasts: ToastItem[];
  onDismiss: (id: string) => void;
}

const TONE_STYLES: Record<ToastTone, string> = {
  success: "text-accent-strong",
  info: "text-ink-soft",
  error: "text-danger",
};

/** Floating toast stack rendered in a portal above everything else. */
export default function Toasts({ toasts, onDismiss }: ToastsProps) {
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  if (!mounted || toasts.length === 0) return null;

  return createPortal(
    <div
      className="pointer-events-none fixed inset-x-0 bottom-4 z-[120] flex flex-col items-center gap-2 px-4"
      aria-live="polite"
      aria-atomic="false"
    >
      {toasts.map((toast) => {
        const Icon =
          toast.tone === "success"
            ? CheckCircle2
            : toast.tone === "error"
              ? AlertCircle
              : Info;
        return (
          <div
            key={toast.id}
            role="status"
            className="toast pointer-events-auto flex max-w-md animate-toast items-start gap-2.5 py-3 pe-2.5 ps-3.5 text-[13px] font-bold"
          >
            <Icon
              size={17}
              className={`mt-0.5 shrink-0 ${TONE_STYLES[toast.tone]}`}
              aria-hidden="true"
            />
            <span className="leading-relaxed">{toast.message}</span>
            <button
              type="button"
              onClick={() => onDismiss(toast.id)}
              className="btn grid h-7 w-7 shrink-0 place-items-center text-ink"
              aria-label="Dismiss notification"
            >
              <X size={13} />
            </button>
          </div>
        );
      })}
    </div>,
    document.body,
  );
}

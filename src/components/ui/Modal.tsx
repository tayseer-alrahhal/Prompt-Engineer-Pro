"use client";

import { X } from "lucide-react";
import { useEffect, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";

interface ModalProps {
  open: boolean;
  onClose: () => void;
  labelledBy: string;
  /** Tailwind max-width class for the panel. */
  widthClass?: string;
  children: ReactNode;
}

/**
 * Accessible editorial modal: closes on Escape or backdrop click, locks the
 * page behind it, and docks as a sheet on small screens. Rendered in a portal
 * so ancestor transforms never break `position: fixed`.
 */
export default function Modal({
  open,
  onClose,
  labelledBy,
  widthClass = "sm:max-w-xl",
  children,
}: ModalProps) {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!open) return;

    const handleKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    document.addEventListener("keydown", handleKey);

    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", handleKey);
    };
  }, [open, onClose]);

  if (!mounted || !open) return null;

  return createPortal(
    <div
      className="fixed inset-0 z-[100] flex items-end justify-center overflow-y-auto sm:items-center sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby={labelledBy}
    >
      <button
        type="button"
        aria-label="Close dialog"
        tabIndex={-1}
        onClick={onClose}
        className="fixed inset-0 animate-fade-in cursor-default"
        style={{ background: "var(--overlay)" }}
      />
      <div
        className={`modal-panel relative flex max-h-[92dvh] w-full animate-pop flex-col overflow-hidden sm:max-h-[88dvh] ${widthClass}`}
      >
        {children}
      </div>
    </div>,
    document.body,
  );
}

interface ModalCloseButtonProps {
  onClick: () => void;
  label: string;
}

/** Shared square close button used in modal headers. */
export function ModalCloseButton({ onClick, label }: ModalCloseButtonProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      title={label}
      className="btn grid h-9 w-9 shrink-0 place-items-center text-ink"
    >
      <X size={16} />
    </button>
  );
}

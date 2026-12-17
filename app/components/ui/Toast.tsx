"use client";

import { Button } from "./Button";

type ToastProps = {
  message: string | null;
  dismissLabel: string;
  onDismiss: () => void;
};

export function Toast({ message, dismissLabel, onDismiss }: ToastProps) {
  return (
    <div className={message
      ? "fixed inset-x-4 bottom-4 z-50 mx-auto flex max-w-md flex-wrap items-center gap-3 rounded-2xl border border-slate-200 bg-white p-4 text-sm text-brand-navy shadow-lg"
      : "sr-only"}
    >
      <p role="status" aria-atomic="true" className="min-w-0 flex-1 wrap-anywhere">{message}</p>
      {message && <Button variant="ghost" onClick={onDismiss}>{dismissLabel}</Button>}
    </div>
  );
}

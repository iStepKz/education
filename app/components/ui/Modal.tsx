"use client";

import { type ReactNode, useId } from "react";
import { Button } from "./Button";

type ModalProps = {
  open: boolean;
  title: string;
  description?: string;
  children?: ReactNode;
  closeLabel: string;
  onClose: () => void;
  action?: ReactNode;
};

function showDialog(dialog: HTMLDialogElement | null) {
  if (!dialog) return;
  dialog.showModal();
  return () => dialog.close();
}

export function Modal({ open, title, description, children, closeLabel, onClose, action }: ModalProps) {
  const id = useId();
  if (!open) return null;

  return (
    <dialog
      ref={showDialog}
      aria-labelledby={`${id}-title`}
      aria-describedby={description ? `${id}-description` : undefined}
      onClose={(event) => {
        if (!event.currentTarget.open) onClose();
      }}
      className="m-auto max-h-[90dvh] w-[min(30rem,92vw)] overflow-y-auto rounded-3xl bg-white p-6 text-brand-navy shadow-xl backdrop:bg-brand-navy/50"
    >
      <h2 id={`${id}-title`} className="text-xl font-semibold">{title}</h2>
      {description && <p id={`${id}-description`} className="mt-3 text-slate-600">{description}</p>}
      {children}
      <div className="mt-6 flex flex-wrap justify-end gap-3">
        <Button variant="outline" onClick={onClose}>{closeLabel}</Button>
        {action}
      </div>
    </dialog>
  );
}

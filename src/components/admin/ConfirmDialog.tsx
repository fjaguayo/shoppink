"use client";

import { useEffect, useRef } from "react";
import { Button } from "@/components/ui/ui";
import s from "./forms.module.css";

/** Ventana de confirmación accesible (usa <dialog>, que atrapa el foco y se cierra con Esc). */
export function ConfirmDialog({
  open,
  title,
  children,
  confirmLabel,
  danger = true,
  busy = false,
  onConfirm,
  onClose,
}: {
  open: boolean;
  title: string;
  children: React.ReactNode;
  confirmLabel: string;
  danger?: boolean;
  busy?: boolean;
  onConfirm: () => void;
  onClose: () => void;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (open && !d.open) d.showModal();
    if (!open && d.open) d.close();
  }, [open]);
  return (
    <dialog ref={ref} className={s.dialog} onClose={onClose} aria-labelledby="confirm-title">
      <h2 id="confirm-title">{title}</h2>
      <div className={s.dialogBody}>{children}</div>
      <div className={s.dialogActions}>
        <Button type="button" variant="secondary" onClick={onClose} autoFocus>
          Cancelar
        </Button>
        <Button type="button" className={danger ? s.danger : undefined} onClick={onConfirm} disabled={busy}>
          {busy ? "Un momento…" : confirmLabel}
        </Button>
      </div>
    </dialog>
  );
}

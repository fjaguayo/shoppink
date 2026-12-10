"use client";

import { startTransition } from "react";

/**
 * React 19 vacía el formulario tras una acción de servidor. Si hay errores,
 * el dueño perdería lo escrito. Enviándolo a mano se conserva.
 */
export function noReset(action: (fd: FormData) => void) {
  return (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    startTransition(() => action(fd));
  };
}

"use client";

import { useActionState, useEffect } from "react";
import { updateRequest, type Result } from "@/lib/admin/actions";
import { STATUS_LABEL } from "@/lib/admin/labels";
import { Button, Field, Textarea } from "@/components/ui/ui";
import { toast } from "./AdminToast";
import a from "./admin.module.css";
import r from "./requests.module.css";

export function RequestForm({ id, status, notes, kind }: { id: number; status: string; notes: string; kind: string }) {
  const [state, action, pending] = useActionState<Result | null, FormData>(updateRequest, null);
  useEffect(() => {
    if (state) toast(state.message, state.ok ? "ok" : "err");
  }, [state]);
  const opts = Object.entries(STATUS_LABEL).filter(([k]) => kind === "reserva" || k !== "lista");
  return (
    <form action={action} className={a.panel} key={`${status}-${notes}`}>
      <h2>Seguimiento</h2>
      <input type="hidden" name="id" value={id} />
      <fieldset className={r.status}>
        <legend>Estado</legend>
        {opts.map(([k, l]) => (
          <label key={k}>
            <input type="radio" name="status" value={k} defaultChecked={status === k} />
            <span>{l}</span>
          </label>
        ))}
      </fieldset>
      <Field id="adminNotes" label="Notas internas" optional hint="Solo las ves tú: «Llamado el martes, pasa el jueves».">
        <Textarea id="adminNotes" name="adminNotes" rows={4} defaultValue={notes} />
      </Field>
      <div style={{ marginTop: "1rem" }}>
        <Button type="submit" block disabled={pending}>
          {pending ? "Guardando…" : "Guardar"}
        </Button>
      </div>
    </form>
  );
}

"use client";

import { useActionState, useEffect, useState } from "react";
import { saveStore, type Result } from "@/lib/admin/actions";
import type { Store } from "@/db/schema";
import { Button, Field, Input, Textarea } from "@/components/ui/ui";
import { toast } from "./AdminToast";
import { noReset } from "./useNoReset";
import f from "./forms.module.css";
import st from "./store.module.css";

const DAYS: [string, string][] = [
  ["Mo", "Lunes"],
  ["Tu", "Martes"],
  ["We", "Miércoles"],
  ["Th", "Jueves"],
  ["Fr", "Viernes"],
  ["Sa", "Sábado"],
  ["Su", "Domingo"],
];

export function StoreForm({ store }: { store: Store }) {
  const [state, action, pending] = useActionState<Result | null, FormData>(saveStore, null);
  const err = state?.errors ?? {};
  useEffect(() => {
    if (state) toast(state.message, state.ok ? "ok" : "err");
  }, [state]);
  const spec = store.hoursSpec ?? [];
  const dayOf = (d: string) => spec.find((x) => x.days.includes(d));
  const [open, setOpen] = useState<Record<string, boolean>>(Object.fromEntries(DAYS.map(([d]) => [d, !!dayOf(d)])));
  const id = (k: string) => `${store.slug}-${k}`;
  const inv = (k: string) => (err[k] ? { "aria-invalid": true as const, "aria-describedby": `${id(k)}-error` } : {});
  const today = new Date().toISOString().slice(0, 10);

  return (
    <form onSubmit={noReset(action)} className={f.fieldset} noValidate>
      <h2 className={f.legend}>{store.name}</h2>
      <input type="hidden" name="id" value={store.id} />
      <div className={st.grid}>
        <div className={f.form}>
          <div className={st.notice}>
            <Field id={id("notice")} label="Aviso temporal" optional hint="Sale en amarillo arriba de toda la web. Ej.: «Cerrado por vacaciones del 24 al 26».">
              <Input id={id("notice")} name="notice" defaultValue={store.notice ?? ""} maxLength={200} />
            </Field>
            <Field id={id("noticeUntil")} label="Quitar el aviso automáticamente el" optional error={err.noticeUntil} hint="Si lo dejas vacío, se queda hasta que lo borres.">
              <Input id={id("noticeUntil")} name="noticeUntil" type="date" min={today} defaultValue={store.noticeUntil ?? ""} {...inv("noticeUntil")} />
            </Field>
          </div>
          <div className={f.cols}>
            <Field id={id("phone")} label="Teléfono" error={err.phone}>
              <Input id={id("phone")} name="phone" type="tel" defaultValue={store.phone} {...inv("phone")} />
            </Field>
            <Field id={id("whatsapp")} label="WhatsApp" optional error={err.whatsapp} hint="Si lo rellenas, aparece el botón de WhatsApp en la reserva.">
              <Input id={id("whatsapp")} name="whatsapp" type="tel" defaultValue={store.whatsapp ?? ""} {...inv("whatsapp")} />
            </Field>
          </div>
          <Field id={id("email")} label="Correo" optional error={err.email}>
            <Input id={id("email")} name="email" type="email" defaultValue={store.email ?? ""} {...inv("email")} />
          </Field>
          <div className={f.cols}>
            <Field id={id("address")} label="Dirección" error={err.address}>
              <Input id={id("address")} name="address" defaultValue={store.address} {...inv("address")} />
            </Field>
            <Field id={id("postalCode")} label="Código postal" error={err.postalCode}>
              <Input id={id("postalCode")} name="postalCode" inputMode="numeric" defaultValue={store.postalCode} {...inv("postalCode")} />
            </Field>
          </div>
          <Field id={id("mapsUrl")} label="Enlace de Google Maps" optional>
            <Input id={id("mapsUrl")} name="mapsUrl" type="url" defaultValue={store.mapsUrl ?? ""} />
          </Field>
        </div>

        <div className={f.form}>
          <fieldset className={st.hours}>
            <legend>Horario de apertura</legend>
            {DAYS.map(([d, label]) => {
              const h = dayOf(d);
              return (
                <div key={d} className={st.day}>
                  <label className={st.dayName}>
                    <input type="checkbox" name={`open_${d}`} checked={open[d]} onChange={(e) => setOpen({ ...open, [d]: e.target.checked })} />
                    {label}
                  </label>
                  {open[d] ? (
                    <span className={st.times}>
                      <label>
                        <span className="sr-only">{label}, abre a las</span>
                        <input type="time" name={`opens_${d}`} defaultValue={h?.opens ?? "09:30"} aria-invalid={err[`h_${d}`] ? true : undefined} />
                      </label>
                      <span aria-hidden="true">a</span>
                      <label>
                        <span className="sr-only">{label}, cierra a las</span>
                        <input type="time" name={`closes_${d}`} defaultValue={h?.closes ?? "14:00"} aria-invalid={err[`h_${d}`] ? true : undefined} />
                      </label>
                    </span>
                  ) : (
                    <span className={st.closed}>Cerrado</span>
                  )}
                  {err[`h_${d}`] && <p className={st.err}>{err[`h_${d}`]}</p>}
                </div>
              );
            })}
          </fieldset>
          <Field id={id("hours")} label="Horario tal como se lee en la web" hint="Una línea por franja. Aquí puedes añadir cosas como «Tardes: solo con cita previa».">
            <Textarea id={id("hours")} name="hours" rows={3} defaultValue={store.hours} />
          </Field>
        </div>
      </div>
      <div className={st.save}>
        <Button type="submit" disabled={pending} icon="check">
          {pending ? "Guardando…" : `Guardar ${store.name}`}
        </Button>
      </div>
    </form>
  );
}

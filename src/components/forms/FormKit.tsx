"use client";

import Link from "next/link";
import { useFormStatus } from "react-dom";
import { Field, Input, Select, Textarea, Notice, Button } from "../ui/ui";
import type { FormState } from "@/lib/forms";
import s from "./FormKit.module.css";

type Common = { name: string; label: string; state: FormState; hint?: string; optional?: boolean; idPrefix?: string };

/** Atributos de accesibilidad comunes: aria-invalid y aria-describedby enlazados con el error. */
function a11y(id: string, state: FormState, name: string, hint?: string) {
  const err = state.errors?.[name];
  return {
    id,
    name,
    "aria-invalid": err ? true : undefined,
    "aria-describedby": err ? `${id}-error` : hint ? `${id}-hint` : undefined,
  } as const;
}

export function TextField({
  type = "text",
  autoComplete,
  inputMode,
  placeholder,
  defaultValue,
  ...c
}: Common & {
  type?: string;
  autoComplete?: string;
  inputMode?: React.HTMLAttributes<HTMLInputElement>["inputMode"];
  placeholder?: string;
  defaultValue?: string;
}) {
  const id = `${c.idPrefix ?? "f"}-${c.name}`;
  return (
    <Field id={id} label={c.label} hint={c.hint} error={c.state.errors?.[c.name]} optional={c.optional}>
      <Input
        {...a11y(id, c.state, c.name, c.hint)}
        type={type}
        autoComplete={autoComplete}
        inputMode={inputMode}
        placeholder={placeholder}
        defaultValue={c.state.values?.[c.name] ?? defaultValue}
        required={!c.optional}
      />
    </Field>
  );
}

export function TextAreaField({ rows = 4, placeholder, ...c }: Common & { rows?: number; placeholder?: string }) {
  const id = `${c.idPrefix ?? "f"}-${c.name}`;
  return (
    <Field id={id} label={c.label} hint={c.hint} error={c.state.errors?.[c.name]} optional={c.optional}>
      <Textarea {...a11y(id, c.state, c.name, c.hint)} rows={rows} placeholder={placeholder} defaultValue={c.state.values?.[c.name]} />
    </Field>
  );
}

export function SelectField({ options, defaultValue, ...c }: Common & { options: { value: string; label: string }[]; defaultValue?: string }) {
  const id = `${c.idPrefix ?? "f"}-${c.name}`;
  return (
    <Field id={id} label={c.label} hint={c.hint} error={c.state.errors?.[c.name]} optional={c.optional}>
      <Select {...a11y(id, c.state, c.name, c.hint)} defaultValue={c.state.values?.[c.name] ?? defaultValue ?? ""}>
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </Select>
    </Field>
  );
}

/** Preferencia de contacto como botones de opción. */
export function ContactPreference({ state, idPrefix = "f", whatsapp = true }: { state: FormState; idPrefix?: string; whatsapp?: boolean }) {
  const current = state.values?.contacto || "telefono";
  const opts = [
    { v: "telefono", l: "Llamada" },
    ...(whatsapp ? [{ v: "whatsapp", l: "WhatsApp" }] : []),
    { v: "email", l: "Correo" },
  ];
  return (
    <fieldset className={s.segmented}>
      <legend>¿Cómo prefieres que te avisemos?</legend>
      <div>
        {opts.map((o) => (
          <label key={o.v}>
            <input type="radio" name="contacto" value={o.v} defaultChecked={current === o.v} id={`${idPrefix}-c-${o.v}`} />
            <span>{o.l}</span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}

export function PrivacyCheck({ state, idPrefix = "f" }: { state: FormState; idPrefix?: string }) {
  const id = `${idPrefix}-privacidad`;
  const err = state.errors?.privacidad;
  return (
    <div className={`${s.check} ${err ? s.checkError : ""}`}>
      <input type="checkbox" id={id} name="privacidad" aria-invalid={err ? true : undefined} aria-describedby={err ? `${id}-error` : undefined} />
      <label htmlFor={id}>
        He leído la <Link href="/privacidad">política de privacidad</Link> y acepto que guardéis mis datos para contestar a esta solicitud.
      </label>
      {err && (
        <p id={`${id}-error`} className={s.checkMsg}>
          {err}
        </p>
      )}
    </div>
  );
}

/** Campo trampa para robots: oculto para personas y lectores de pantalla. */
export function Honeypot() {
  return (
    <div className={s.hp} aria-hidden="true">
      <label>
        No rellenes este campo
        <input type="text" name="web" tabIndex={-1} autoComplete="off" />
      </label>
    </div>
  );
}

export function SubmitButton({ children, pendingText = "Enviando…", block = true }: { children: React.ReactNode; pendingText?: string; block?: boolean }) {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" size="lg" block={block} disabled={pending} aria-disabled={pending}>
      {pending ? pendingText : children}
    </Button>
  );
}

export function FormError({ state }: { state: FormState }) {
  if (state.ok || !state.message) return null;
  return (
    <Notice tone="err" title="No hemos podido enviarlo">
      {state.message}
    </Notice>
  );
}

"use client";

import { useActionState } from "react";
import { submitContact } from "@/lib/actions/public";
import { initialState } from "@/lib/forms";
import { Notice } from "../ui/ui";
import { ContactPreference, FormError, Honeypot, PrivacyCheck, SelectField, SubmitButton, TextAreaField, TextField } from "../forms/FormKit";
import s from "./Content.module.css";

type StoreOpt = { slug: string; name: string };

function Sent({ title, refCode, children }: { title: string; refCode?: string; children: React.ReactNode }) {
  return (
    <Notice tone="ok" title={title}>
      {children} {refCode && <>Tu número de solicitud es <b>{refCode}</b>.</>}
    </Notice>
  );
}

export function ContactForm({ stores }: { stores: StoreOpt[] }) {
  const [state, action] = useActionState(submitContact, initialState);
  if (state.ok)
    return (
      <Sent title="Mensaje enviado" refCode={state.ref}>
        Te contestamos en horario de tienda.
      </Sent>
    );
  return (
    <form action={action} className={s.form} noValidate>
      <FormError state={state} />
      <TextField name="nombre" label="Nombre" autoComplete="name" state={state} idPrefix="contacto" />
      <div className={s.row2}>
        <TextField name="telefono" label="Teléfono" type="tel" inputMode="tel" autoComplete="tel" optional state={state} idPrefix="contacto" />
        <TextField name="email" label="Correo electrónico" type="email" autoComplete="email" optional state={state} idPrefix="contacto" />
      </div>
      <SelectField
        name="tienda"
        label="Tienda"
        optional
        state={state}
        idPrefix="contacto"
        options={[{ value: "", label: "Cualquiera" }, ...stores.map((x) => ({ value: x.slug, label: x.name }))]}
      />
      <TextAreaField name="mensaje" label="¿En qué te podemos ayudar?" rows={5} state={state} idPrefix="contacto" />
      <ContactPreference state={state} idPrefix="contacto" />
      <PrivacyCheck state={state} idPrefix="contacto" />
      <Honeypot />
      <SubmitButton>Enviar mensaje</SubmitButton>
    </form>
  );
}


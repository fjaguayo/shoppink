"use client";

import { useActionState } from "react";
import { submitContact, submitCopierRequest } from "@/lib/actions/public";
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

export function CopierForm({ stores, plans }: { stores: StoreOpt[]; plans: string[] }) {
  const [state, action] = useActionState(submitCopierRequest, initialState);
  if (state.ok)
    return (
      <Sent title="Solicitud enviada" refCode={state.ref}>
        Te llamamos para ver qué equipo os encaja y prepararte un presupuesto sin compromiso.
      </Sent>
    );
  return (
    <form action={action} className={s.form} noValidate>
      <FormError state={state} />
      <div className={s.row2}>
        <TextField name="nombre" label="Nombre" autoComplete="name" state={state} idPrefix="copias" />
        <TextField name="empresa" label="Empresa" autoComplete="organization" optional state={state} idPrefix="copias" />
      </div>
      <div className={s.row2}>
        <TextField name="telefono" label="Teléfono" type="tel" inputMode="tel" autoComplete="tel" state={state} idPrefix="copias" />
        <TextField name="email" label="Correo electrónico" type="email" autoComplete="email" optional state={state} idPrefix="copias" />
      </div>
      <div className={s.row2}>
        <SelectField
          name="plan"
          label="Plan que te interesa"
          optional
          state={state}
          idPrefix="copias"
          options={[{ value: "", label: "Aún no lo sé" }, ...plans.map((p) => ({ value: p, label: p }))]}
        />
        <SelectField
          name="volumen"
          label="Copias al mes (aprox.)"
          state={state}
          idPrefix="copias"
          options={[
            { value: "", label: "Elige una opción" },
            { value: "Menos de 1.000", label: "Menos de 1.000" },
            { value: "1.000 - 3.000", label: "Entre 1.000 y 3.000" },
            { value: "3.000 - 6.000", label: "Entre 3.000 y 6.000" },
            { value: "Más de 6.000", label: "Más de 6.000" },
          ]}
        />
      </div>
      <SelectField
        name="color"
        label="¿Necesitáis color?"
        optional
        state={state}
        idPrefix="copias"
        options={[
          { value: "", label: "No lo sé" },
          { value: "Solo blanco y negro", label: "Solo blanco y negro" },
          { value: "Color", label: "Sí, también color" },
        ]}
      />
      <SelectField
        name="tienda"
        label="Tienda más cercana"
        optional
        state={state}
        idPrefix="copias"
        options={[{ value: "", label: "Cualquiera" }, ...stores.map((x) => ({ value: x.slug, label: x.name }))]}
      />
      <TextAreaField name="mensaje" label="Algo más que debamos saber" optional rows={3} placeholder="Por ejemplo: somos 6 puestos y escaneamos mucho" state={state} idPrefix="copias" />
      <ContactPreference state={state} idPrefix="copias" />
      <PrivacyCheck state={state} idPrefix="copias" />
      <Honeypot />
      <SubmitButton>Pedir presupuesto</SubmitButton>
    </form>
  );
}

"use client";

import Form from "next/form";

/**
 * Formulario GET de filtros. Sin JavaScript funciona con el botón "Aplicar";
 * con JavaScript se aplica solo al marcar una opción, sin recargar la página.
 */
export function AutoForm({ action, id, className, children }: { action: string; id: string; className?: string; children: React.ReactNode }) {
  return (
    <Form
      action={action}
      id={id}
      className={className}
      scroll={false}
      onChange={(e) => {
        const el = e.target as unknown as HTMLInputElement | HTMLSelectElement;
        if (el.type === "radio" || el.type === "checkbox" || el.tagName === "SELECT") el.form?.requestSubmit();
      }}
    >
      {children}
    </Form>
  );
}

/** Selector de orden fuera del formulario (atributo form): envía el formulario al cambiar. */
export function SortSelect(props: React.SelectHTMLAttributes<HTMLSelectElement>) {
  return <select {...props} onChange={(e) => e.currentTarget.form?.requestSubmit()} />;
}

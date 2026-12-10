"use client";

import { useActionState, useEffect, useState } from "react";
import { saveBanner, type Result } from "@/lib/admin/actions";
import type { banners } from "@/db/schema";
import { Button, Field, Input, Select } from "@/components/ui/ui";
import { toast } from "./AdminToast";
import f from "./forms.module.css";
import b from "./banner.module.css";

type Banner = typeof banners.$inferSelect;
type Prod = { id: number; name: string; priceCents: number; salePriceCents: number | null };
const eur = (c: number) => new Intl.NumberFormat("es-ES", { style: "currency", currency: "EUR" }).format(c / 100);

export function BannerForm({ banner, products }: { banner: Banner | null; products: Prod[] }) {
  const [state, action, pending] = useActionState<Result | null, FormData>(saveBanner, null);
  const err = state?.errors ?? {};
  useEffect(() => {
    if (state) toast(state.message, state.ok ? "ok" : "err");
  }, [state]);
  const [v, setV] = useState({
    kicker: banner?.kicker ?? "Oferta de la semana",
    title: banner?.title ?? "",
    text: banner?.text ?? "",
    productId: String(banner?.productId ?? ""),
    ctaLabel: banner?.ctaLabel ?? "Ver ofertas",
    ctaHref: banner?.ctaHref ?? "/ofertas",
    active: banner?.active ?? true,
  });
  const set = (k: keyof typeof v) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) =>
    setV({ ...v, [k]: e.target.type === "checkbox" ? (e.target as HTMLInputElement).checked : e.target.value });
  const prod = products.find((p) => String(p.id) === v.productId);
  const offer = prod?.salePriceCents != null && prod.salePriceCents < prod.priceCents;

  return (
    <div className={b.layout}>
      <form action={action} className={f.fieldset} noValidate>
        {banner && <input type="hidden" name="id" value={banner.id} />}
        <div className={f.form}>
          <label className={f.check}>
            <input type="checkbox" name="active" checked={v.active} onChange={set("active")} />
            <span>
              Mostrar el banner en la portada
              <small>Si lo desactivas, el buscador ocupa todo el ancho.</small>
            </span>
          </label>
          <Field id="kicker" label="Etiqueta pequeña" hint="Ej.: «Oferta de la semana», «Vuelta al cole».">
            <Input id="kicker" name="kicker" value={v.kicker} onChange={set("kicker")} maxLength={40} />
          </Field>
          <Field id="title" label="Título" error={err.title}>
            <Input id="title" name="title" value={v.title} onChange={set("title")} maxLength={120} aria-invalid={err.title ? true : undefined} />
          </Field>
          <Field id="productId" label="Producto que se muestra" optional hint="Se usa su foto y su precio. Si eliges uno, el precio se actualiza solo cuando lo cambies en Productos.">
            <Select id="productId" name="productId" value={v.productId} onChange={set("productId")}>
              <option value="">Ninguno (solo texto)</option>
              {products.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
            </Select>
          </Field>
          {!v.productId && (
            <Field id="text" label="Texto" optional>
              <Input id="text" name="text" value={v.text} onChange={set("text")} maxLength={300} />
            </Field>
          )}
          {v.productId && <input type="hidden" name="text" value={v.text} />}
          <div className={f.cols}>
            <Field id="ctaLabel" label="Texto del botón">
              <Input id="ctaLabel" name="ctaLabel" value={v.ctaLabel} onChange={set("ctaLabel")} maxLength={40} />
            </Field>
            <Field id="ctaHref" label="El botón lleva a" error={err.ctaHref} hint="Ej.: /ofertas o /tinta-y-toner">
              <Input id="ctaHref" name="ctaHref" value={v.ctaHref} onChange={set("ctaHref")} aria-invalid={err.ctaHref ? true : undefined} />
            </Field>
          </div>
          <div>
            <Button type="submit" disabled={pending} icon="check">
              {pending ? "Guardando…" : "Guardar banner"}
            </Button>
          </div>
        </div>
      </form>

      <div className={b.previewWrap}>
        <p className={b.previewLabel}>Así se verá</p>
        <div className={`${b.preview} ${v.active ? "" : b.off}`} aria-hidden="true">
          <p className={b.kicker}>{v.kicker || "Oferta de la semana"}</p>
          <p className={b.title}>{v.title || "Título del banner"}</p>
          {!prod && v.text && <p className={b.text}>{v.text}</p>}
          {prod && (
            <p className={b.price}>
              {offer && <s>{eur(prod.priceCents)}</s>}
              <b>{eur(offer ? prod.salePriceCents! : prod.priceCents)}</b>
            </p>
          )}
          <span className={b.cta}>{v.ctaLabel || "Ver ofertas"}</span>
        </div>
        {!v.active && <p className={b.offNote}>Desactivado: ahora mismo no se ve en la web.</p>}
      </div>
    </div>
  );
}

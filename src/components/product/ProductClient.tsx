"use client";

import { useActionState, useState } from "react";
import { ProductArt, modelCode, type ArtKind, type InkColor } from "./ProductArt";
import { AddToCartButton } from "../cart/CartUi";
import { Halftone } from "../motion/Halftone";
import type { CartItem } from "../cart/CartProvider";
import { Icon } from "../ui/Icon";
import { Notice } from "../ui/ui";
import { submitInquiry } from "@/lib/actions/public";
import { initialState } from "@/lib/forms";
import { ContactPreference, FormError, Honeypot, PrivacyCheck, SelectField, SubmitButton, TextAreaField, TextField } from "../forms/FormKit";
import s from "./ProductPage.module.css";

/* ---------- Galería ---------- */
export function Gallery({ images, name, kind, ink }: { images: { url: string; alt: string }[]; name: string; kind: ArtKind; ink?: InkColor }) {
  const [i, setI] = useState(0);
  const [touched, setTouched] = useState(false);
  if (!images.length)
    return (
      <div className={s.stage}>
        <ProductArt kind={kind} ink={ink} label={`Ilustración de ${name}`} code={kind === "cartridge" || kind === "toner" ? modelCode(name) : undefined} pack={/^(multi)?pack/i.test(name)} />
        <p className={s.noPhoto}>Imagen orientativa</p>
      </div>
    );
  const current = images[Math.min(i, images.length - 1)];
  return (
    <div className={s.gallery}>
      <div className={s.stage}>
        <Halftone key={current.url} skipIfVisible={!touched}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={current.url} alt={current.alt || name} />
        </Halftone>
      </div>
      {images.length > 1 && (
        <ul className={s.thumbs} aria-label="Más fotos">
          {images.map((im, n) => (
            <li key={im.url}>
              <button type="button" onClick={() => {
                  setI(n);
                  setTouched(true);
                }} aria-current={n === i ? "true" : undefined} aria-label={`Ver foto ${n + 1} de ${images.length}`}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={im.url} alt="" loading="lazy" />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

/* ---------- Cantidad y reservar ---------- */
export function BuyBox({ item, maxStock }: { item: Omit<CartItem, "qty">; maxStock: number | null }) {
  const [qty, setQty] = useState(1);
  const max = 20;
  return (
    <div className={s.buy}>
      <div className={s.qty} role="group" aria-label="Cantidad">
        <button type="button" onClick={() => setQty((q) => Math.max(1, q - 1))} disabled={qty <= 1} aria-label="Quitar una unidad">
          <Icon name="minus" size={18} />
        </button>
        <output aria-live="polite" aria-label={`${qty} ${qty === 1 ? "unidad" : "unidades"}`}>{qty}</output>
        <button type="button" onClick={() => setQty((q) => Math.min(max, q + 1))} disabled={qty >= max} aria-label="Añadir una unidad">
          <Icon name="plus" size={18} />
        </button>
      </div>
      <AddToCartButton item={item} qty={qty} size="lg" label="Reservar para recoger" />
      {maxStock != null && qty > maxStock && (
        <p className={s.qtyNote}>
          <Icon name="info" size={16} /> Ahora mismo hay {maxStock} en la tienda con más stock. Resérvalo igualmente: te avisamos cuando lo tengamos todo.
        </p>
      )}
    </div>
  );
}

/* ---------- Consulta (producto agotado o dudas) ---------- */
export function InquiryForm({
  productId,
  productName,
  inStock,
  stores,
}: {
  productId: number;
  productName: string;
  inStock: boolean;
  stores: { slug: string; name: string }[];
}) {
  const [state, action] = useActionState(submitInquiry, initialState);
  if (state.ok)
    return (
      <Notice tone="ok" title="Consulta enviada">
        Te contestamos en horario de tienda. Tu número de consulta es <b>{state.ref}</b>.
      </Notice>
    );
  return (
    <form action={action} className={s.inquiry} noValidate>
      <input type="hidden" name="producto" value={productId} />
      <FormError state={state} />
      <div className={s.row2}>
        <TextField name="nombre" label="Nombre" state={state} autoComplete="name" idPrefix="consulta" />
        <TextField name="telefono" label="Teléfono" type="tel" inputMode="tel" autoComplete="tel" state={state} idPrefix="consulta" />
      </div>
      <SelectField
        name="tienda"
        label="Tienda que te queda mejor"
        optional
        state={state}
        idPrefix="consulta"
        options={[{ value: "", label: "Me da igual" }, ...stores.map((st) => ({ value: st.slug, label: st.name }))]}
      />
      <TextAreaField name="mensaje" label="Tu pregunta" optional rows={3} state={state} idPrefix="consulta" placeholder={inStock ? "Por ejemplo: ¿me sirve para mi impresora?" : `¿Cuándo tendréis «${productName}»?`} />
      <ContactPreference state={state} idPrefix="consulta" />
      <PrivacyCheck state={state} idPrefix="consulta" />
      <Honeypot />
      <SubmitButton>Enviar consulta</SubmitButton>
    </form>
  );
}

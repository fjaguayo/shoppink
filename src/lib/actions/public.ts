"use server";

import { and, eq, inArray } from "drizzle-orm";
import { db, schema as t } from "@/db/client";
import { checkEmail, checkName, checkPhone, checkPrivacy, clean, refCode, text, type FormState } from "../forms";

const PREFS = ["telefono", "whatsapp", "email"] as const;

async function storeIdFor(slug: string) {
  if (!slug) return null;
  const [s] = await db.select({ id: t.stores.id }).from(t.stores).where(eq(t.stores.slug, slug));
  return s?.id ?? null;
}

/** Campos comunes a todas las solicitudes. */
function common(fd: FormData, opts: { phoneRequired: boolean; emailRequired?: boolean }) {
  const values = {
    nombre: text(fd, "nombre", 80),
    telefono: text(fd, "telefono", 30),
    email: text(fd, "email", 120),
    tienda: text(fd, "tienda", 40),
    mensaje: text(fd, "mensaje", 2000),
    contacto: text(fd, "contacto", 20),
  };
  const errors = {
    nombre: checkName(values.nombre),
    telefono: checkPhone(values.telefono, opts.phoneRequired),
    email: checkEmail(values.email, !!opts.emailRequired),
    privacidad: checkPrivacy(fd),
  };
  const pref = (PREFS as readonly string[]).includes(values.contacto) ? (values.contacto as (typeof PREFS)[number]) : null;
  return { values, errors, pref };
}

const isBot = (fd: FormData) => text(fd, "web") !== "";

async function insertRequest(row: typeof t.requests.$inferInsert) {
  const [r] = await db.insert(t.requests).values(row).returning({ id: t.requests.id });
  return refCode(r.id, row.kind);
}

/* ---------- Reserva para recoger en tienda ---------- */
export async function submitReservation(_: FormState, fd: FormData): Promise<FormState> {
  const { values, errors, pref } = common(fd, { phoneRequired: true });
  const storeId = await storeIdFor(values.tienda);
  let lines: { id: number; qty: number }[] = [];
  try {
    lines = (JSON.parse(text(fd, "items", 5000) || "[]") as { id: number; qty: number }[])
      .filter((l) => Number.isInteger(l.id) && Number.isInteger(l.qty) && l.qty > 0)
      .map((l) => ({ id: l.id, qty: Math.min(20, l.qty) }));
  } catch {
    lines = [];
  }
  const all = clean({
    ...errors,
    tienda: storeId ? undefined : "Elige en qué tienda quieres recogerlo.",
    items: lines.length ? undefined : "Tu reserva está vacía. Añade algún producto antes de enviarla.",
  });
  if (Object.keys(all).length) return { ok: false, errors: all, values, message: "Revisa los campos marcados en rojo." };
  if (isBot(fd)) return { ok: true, ref: "R-00000" };

  // Precios congelados desde la base de datos, nunca desde el navegador
  const products = await db
    .select({ id: t.products.id, name: t.products.name, ref: t.products.ref, price: t.products.priceCents, sale: t.products.salePriceCents })
    .from(t.products)
    .where(and(inArray(t.products.id, lines.map((l) => l.id)), eq(t.products.hidden, false)));
  const items = lines
    .map((l) => {
      const p = products.find((x) => x.id === l.id);
      if (!p) return null;
      const unit = p.sale != null && p.sale < p.price ? p.sale : p.price;
      return { productId: p.id, name: p.name, ref: p.ref, qty: l.qty, unitCents: unit };
    })
    .filter((x) => x !== null);
  if (!items.length)
    return { ok: false, values, message: "Los productos de tu reserva ya no están disponibles en la web. Llámanos y te ayudamos." };

  const ref = await insertRequest({
    kind: "reserva",
    name: values.nombre,
    phone: values.telefono,
    email: values.email || null,
    storeId,
    message: values.mensaje || null,
    items,
    contactPreference: pref ?? "telefono",
  });
  return { ok: true, ref, values };
}

/* ---------- Consulta sobre un producto (p. ej. agotado) ---------- */
export async function submitInquiry(_: FormState, fd: FormData): Promise<FormState> {
  const { values, errors, pref } = common(fd, { phoneRequired: true });
  const productId = Number(text(fd, "producto"));
  const all = clean(errors);
  if (Object.keys(all).length) return { ok: false, errors: all, values, message: "Revisa los campos marcados en rojo." };
  if (isBot(fd)) return { ok: true, ref: "C-00000" };
  const [p] = Number.isInteger(productId)
    ? await db.select({ id: t.products.id, name: t.products.name, ref: t.products.ref, price: t.products.priceCents }).from(t.products).where(eq(t.products.id, productId))
    : [];
  const ref = await insertRequest({
    kind: "consulta",
    name: values.nombre,
    phone: values.telefono,
    email: values.email || null,
    storeId: await storeIdFor(values.tienda),
    message: values.mensaje || "¿Cuándo tendréis disponible este producto?",
    items: p ? [{ productId: p.id, name: p.name, ref: p.ref, qty: 1, unitCents: p.price }] : null,
    contactPreference: pref ?? "telefono",
  });
  return { ok: true, ref };
}

/* ---------- Formulario de contacto ---------- */
export async function submitContact(_: FormState, fd: FormData): Promise<FormState> {
  const { values, errors, pref } = common(fd, { phoneRequired: false });
  const all = clean({
    ...errors,
    telefono: !values.telefono && !values.email ? "Déjanos un teléfono o un correo para poder contestarte." : errors.telefono,
    mensaje: values.mensaje ? undefined : "Cuéntanos en qué te podemos ayudar.",
  });
  if (Object.keys(all).length) return { ok: false, errors: all, values, message: "Revisa los campos marcados en rojo." };
  if (isBot(fd)) return { ok: true, ref: "M-00000" };
  const ref = await insertRequest({
    kind: "contacto",
    name: values.nombre,
    phone: values.telefono || null,
    email: values.email || null,
    storeId: await storeIdFor(values.tienda),
    message: values.mensaje,
    contactPreference: pref ?? (values.email && !values.telefono ? "email" : "telefono"),
  });
  return { ok: true, ref };
}

/* ---------- Alquiler de fotocopiadora ---------- */
export async function submitCopierRequest(_: FormState, fd: FormData): Promise<FormState> {
  const { values, errors, pref } = common(fd, { phoneRequired: true });
  const extra = {
    empresa: text(fd, "empresa", 120),
    plan: text(fd, "plan", 60),
    volumen: text(fd, "volumen", 60),
    color: text(fd, "color", 20),
  };
  const all = clean({ ...errors, volumen: extra.volumen ? undefined : "Indica más o menos cuántas copias hacéis al mes." });
  if (Object.keys(all).length)
    return { ok: false, errors: all, values: { ...values, ...extra }, message: "Revisa los campos marcados en rojo." };
  if (isBot(fd)) return { ok: true, ref: "F-00000" };
  const meta = Object.fromEntries(Object.entries(extra).filter(([, v]) => v));
  const ref = await insertRequest({
    kind: "fotocopiadora",
    name: values.nombre,
    phone: values.telefono,
    email: values.email || null,
    storeId: await storeIdFor(values.tienda),
    message: values.mensaje || null,
    meta,
    contactPreference: pref ?? "telefono",
  });
  return { ok: true, ref };
}


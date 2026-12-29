"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { and, eq, inArray, like } from "drizzle-orm";
import { db, schema as t } from "@/db/client";
import { requireAdmin } from "./auth";
import { slugify, searchable } from "@/lib/slug";
import { SHOW_PRICES } from "@/lib/shop";
import { storage, ALLOWED_IMAGE_TYPES, MAX_IMAGE_BYTES } from "@/lib/storage";
import { ART_KINDS, INK_COLORS, SECTIONS } from "@/db/schema";

export type Result = { ok: boolean; message: string; errors?: Record<string, string>; id?: number };

const now = () => new Date().toISOString().replace("T", " ").slice(0, 19);
const refresh = () => revalidatePath("/", "layout");

/** "12,90", "12.90", "12,90 €" → 1290 céntimos. Vacío → null. NaN → undefined (error). */
function parseEuros(raw: FormDataEntryValue | null): number | null | undefined {
  const s = String(raw ?? "").replace(/[€\s]/g, "").replace(/\.(?=\d{3}(\D|$))/g, "").replace(",", ".");
  if (!s) return null;
  const n = Number(s);
  if (!Number.isFinite(n) || n < 0 || n > 100000) return undefined;
  return Math.round(n * 100);
}
function parseInt0(raw: FormDataEntryValue | null, max = 100000): number | null | undefined {
  const s = String(raw ?? "").trim();
  if (!s) return null;
  if (!/^\d+$/.test(s)) return undefined;
  const n = Number(s);
  return n > max ? undefined : n;
}
const str = (fd: FormData, k: string, max = 2000) => String(fd.get(k) ?? "").trim().slice(0, max);

/* ---------- Edición rápida desde la tabla ---------- */
export async function quickUpdate(productId: number, field: string, value: string): Promise<Result> {
  await requireAdmin();
  const [p] = await db.select().from(t.products).where(eq(t.products.id, productId));
  if (!p) return { ok: false, message: "Ese producto ya no existe. Recarga la página." };

  if (field === "price" || field === "sale") {
    const cents = parseEuros(value);
    if (cents === undefined) return { ok: false, message: "Escribe el precio con números, por ejemplo 12,90." };
    if (field === "price") {
      if (cents === null || cents === 0) return { ok: false, message: "El precio no puede quedar vacío." };
      if (p.salePriceCents != null && p.salePriceCents >= cents)
        return { ok: false, message: "El precio de oferta tiene que ser más bajo que el precio normal." };
      await db.update(t.products).set({ priceCents: cents, updatedAt: now() }).where(eq(t.products.id, productId));
    } else {
      if (cents != null && cents >= p.priceCents)
        return { ok: false, message: "El precio de oferta tiene que ser más bajo que el precio normal. Para quitar la oferta, déjalo vacío." };
      await db.update(t.products).set({ salePriceCents: cents, updatedAt: now() }).where(eq(t.products.id, productId));
    }
  } else if (field.startsWith("stock:")) {
    const storeId = Number(field.slice(6));
    const qty = parseInt0(value, 9999);
    if (qty === undefined) return { ok: false, message: "El stock tiene que ser un número entero, sin decimales." };
    await db
      .insert(t.stock)
      .values({ productId, storeId, qty: qty ?? 0 })
      .onConflictDoUpdate({ target: [t.stock.productId, t.stock.storeId], set: { qty: qty ?? 0, updatedAt: now() } });
  } else if (field === "featured" || field === "hidden") {
    await db.update(t.products).set({ [field]: value === "1", updatedAt: now() }).where(eq(t.products.id, productId));
  } else {
    return { ok: false, message: "No se ha podido guardar." };
  }
  refresh();
  return { ok: true, message: "Guardado" };
}

/* ---------- Duplicar y borrar ---------- */
async function uniqueSlug(base: string, exceptId?: number) {
  let slug = slugify(base) || "producto";
  for (let i = 2; ; i++) {
    const [hit] = await db.select({ id: t.products.id }).from(t.products).where(eq(t.products.slug, slug));
    if (!hit || hit.id === exceptId) return slug;
    slug = `${slugify(base)}-${i}`;
  }
}

export async function duplicateProduct(id: number) {
  await requireAdmin();
  const [p] = await db.select().from(t.products).where(eq(t.products.id, id));
  if (!p) return { ok: false, message: "Ese producto ya no existe." } satisfies Result;
  // La copia no es el artículo del proveedor: una tarifa nueva no debe tocarla
  const { id: _omit, createdAt: _c, updatedAt: _u, source: _s, supplierCode: _sc, ...rest } = p;
  void _omit; void _c; void _u; void _s; void _sc;
  const name = `${p.name} (copia)`;
  const [n] = await db
    .insert(t.products)
    .values({ ...rest, name, slug: await uniqueSlug(name), hidden: true, featured: false })
    .returning({ id: t.products.id });
  const [pp, stores] = await Promise.all([
    db.select().from(t.productPrinters).where(eq(t.productPrinters.productId, id)),
    db.select({ id: t.stores.id }).from(t.stores),
  ]);
  if (pp.length) await db.insert(t.productPrinters).values(pp.map((r) => ({ productId: n.id, printerId: r.printerId })));
  await db.insert(t.stock).values(stores.map((s) => ({ productId: n.id, storeId: s.id, qty: 0 })));
  refresh();
  redirect(`/admin/productos/${n.id}?copia=1`);
}

export async function deleteProduct(id: number): Promise<Result> {
  await requireAdmin();
  const imgs = await db.select().from(t.productImages).where(eq(t.productImages.productId, id));
  await db.update(t.banners).set({ productId: null }).where(eq(t.banners.productId, id));
  await db.delete(t.products).where(eq(t.products.id, id));
  await Promise.all(imgs.map((i) => storage().delete(i.storageKey)));
  refresh();
  return { ok: true, message: "Producto borrado" };
}

/* ---------- Ficha completa ---------- */
export async function saveProduct(_: Result | null, fd: FormData): Promise<Result> {
  await requireAdmin();
  const id = Number(fd.get("id")) || null;
  const errors: Record<string, string> = {};

  const name = str(fd, "name", 200);
  if (name.length < 3) errors.name = "Escribe el nombre del producto.";
  const ref = str(fd, "ref", 60);
  if (!ref) errors.ref = "Escribe la referencia (la del fabricante o una vuestra).";
  const categoryId = Number(fd.get("categoryId"));
  const [cat] = categoryId ? await db.select().from(t.categories).where(eq(t.categories.id, categoryId)) : [];
  if (!cat) errors.categoryId = "Elige una categoría.";
  const brandId = Number(fd.get("brandId")) || null;

  // Sin precios en la web, el formulario no los pide y se conservan los que hubiera
  const price = parseEuros(fd.get("price"));
  if (SHOW_PRICES && (price === undefined || price === null || price === 0)) errors.price = "Escribe el precio con IVA, por ejemplo 12,90.";
  const sale = parseEuros(fd.get("sale"));
  if (sale === undefined) errors.sale = "Escribe el precio de oferta con números, o déjalo vacío.";
  else if (sale != null && price && sale >= price) errors.sale = "Tiene que ser más bajo que el precio normal.";

  const yieldPages = parseInt0(fd.get("yieldPages"), 200000);
  if (yieldPages === undefined) errors.yieldPages = "Escribe solo el número de páginas, sin puntos.";
  const warranty = parseInt0(fd.get("warrantyMonths"), 120);
  if (warranty === undefined) errors.warrantyMonths = "Escribe los meses con un número.";
  const battery = parseInt0(fd.get("batteryHealth"), 100);
  if (battery === undefined) errors.batteryHealth = "Escribe un número del 0 al 100.";

  const supplyType = str(fd, "supplyType");
  const inkColor = str(fd, "inkColor");
  const grade = str(fd, "grade");
  const artKind = str(fd, "artKind");

  const stores = await db.select({ id: t.stores.id }).from(t.stores);
  const stockVals: { storeId: number; qty: number }[] = [];
  for (const s of stores) {
    const q = parseInt0(fd.get(`stock_${s.id}`), 9999);
    if (q === undefined) errors[`stock_${s.id}`] = "Número entero, sin decimales.";
    else stockVals.push({ storeId: s.id, qty: q ?? 0 });
  }

  const specs: [string, string][] = str(fd, "specs", 4000)
    .split("\n")
    .map((l) => l.split(":"))
    .filter((p) => p.length >= 2 && p[0].trim())
    .map((p) => [p[0].trim(), p.slice(1).join(":").trim()]);

  if (Object.keys(errors).length) return { ok: false, message: "Revisa los campos marcados en rojo.", errors };

  const values = {
    name,
    ref,
    description: str(fd, "description", 4000) || null,
    categoryId,
    brandId,
    ...(SHOW_PRICES && { priceCents: price!, salePriceCents: sale ?? null }),
    supplyType: supplyType === "original" || supplyType === "compatible" ? (supplyType as "original" | "compatible") : null,
    inkColor: (INK_COLORS as readonly string[]).includes(inkColor) ? (inkColor as (typeof INK_COLORS)[number]) : null,
    yieldPages: yieldPages ?? null,
    grade: grade === "A" || grade === "B" || grade === "C" ? (grade as "A" | "B" | "C") : null,
    batteryHealth: battery ?? null,
    conditionNotes: str(fd, "conditionNotes", 1000) || null,
    warrantyMonths: warranty ?? null,
    specs: specs.length ? specs : null,
    artKind: (ART_KINDS as readonly string[]).includes(artKind) ? (artKind as (typeof ART_KINDS)[number]) : "cartridge",
    featured: fd.get("featured") === "on",
    onOrder: fd.get("onOrder") === "on",
    hidden: fd.get("visible") !== "on",
    updatedAt: now(),
  };

  let productId = id;
  if (id) {
    await db.update(t.products).set({ ...values, slug: await uniqueSlug(str(fd, "slug") || name, id) }).where(eq(t.products.id, id));
  } else {
    const [n] = await db.insert(t.products).values({ priceCents: 0, ...values, slug: await uniqueSlug(name) }).returning({ id: t.products.id });
    productId = n.id;
  }
  // Un artículo de proveedor sin unidades sigue sin fila de stock, para no salir como «agotado»
  const had = new Set((await db.select({ id: t.stock.storeId }).from(t.stock).where(eq(t.stock.productId, productId!))).map((r) => r.id));
  for (const s of stockVals.filter((v) => v.qty > 0 || had.has(v.storeId) || !values.onOrder))
    await db
      .insert(t.stock)
      .values({ productId: productId!, storeId: s.storeId, qty: s.qty })
      .onConflictDoUpdate({ target: [t.stock.productId, t.stock.storeId], set: { qty: s.qty, updatedAt: now() } });

  const printerIds = fd
    .getAll("printers")
    .map(Number)
    .filter((n) => n > 0);
  await db.delete(t.productPrinters).where(eq(t.productPrinters.productId, productId!));
  if (printerIds.length)
    await db.insert(t.productPrinters).values([...new Set(printerIds)].map((printerId) => ({ productId: productId!, printerId })));

  refresh();
  if (!id) redirect(`/admin/productos/${productId}?creado=1`);
  return { ok: true, message: "Cambios guardados. Ya se ven en la web.", id: productId! };
}

/* ---------- Impresoras ---------- */
export async function findPrinters(q: string) {
  await requireAdmin();
  const n = searchable(q).trim();
  if (n.length < 2) return [];
  const words = n.split(/\s+/).slice(0, 4);
  return db
    .select({ id: t.printers.id, model: t.printers.model, brand: t.brands.name })
    .from(t.printers)
    .innerJoin(t.brands, eq(t.printers.brandId, t.brands.id))
    .where(and(...words.map((w) => like(t.printers.searchText, `%${w}%`))))
    .limit(12);
}

export async function createPrinter(brandId: number, model: string): Promise<Result & { printer?: { id: number; model: string; brand: string } }> {
  await requireAdmin();
  const m = model.trim().slice(0, 80);
  const [brand] = await db.select().from(t.brands).where(eq(t.brands.id, brandId));
  if (!brand || m.length < 2) return { ok: false, message: "Elige la marca y escribe el modelo de la impresora." };
  const [exists] = await db
    .select({ id: t.printers.id })
    .from(t.printers)
    .where(and(eq(t.printers.brandId, brandId), eq(t.printers.model, m)));
  if (exists) return { ok: true, message: "Ya existía", printer: { id: exists.id, model: m, brand: brand.name } };
  const [p] = await db
    .insert(t.printers)
    .values({ brandId, model: m, slug: slugify(`${brand.name} ${m}`), searchText: searchable(`${brand.name} ${m}`) })
    .returning({ id: t.printers.id });
  return { ok: true, message: "Impresora añadida", printer: { id: p.id, model: m, brand: brand.name } };
}

/* ---------- Imágenes ---------- */
export async function uploadImages(productId: number, fd: FormData): Promise<Result> {
  await requireAdmin();
  const files = fd.getAll("files").filter((f): f is File => f instanceof File && f.size > 0);
  if (!files.length) return { ok: false, message: "No has elegido ninguna foto." };
  const existing = await db.select({ id: t.productImages.id }).from(t.productImages).where(eq(t.productImages.productId, productId));
  const [p] = await db.select({ name: t.products.name }).from(t.products).where(eq(t.products.id, productId));
  if (!p) return { ok: false, message: "Ese producto ya no existe." };
  let order = existing.length;
  const skipped: string[] = [];
  for (const f of files.slice(0, 10)) {
    if (!ALLOWED_IMAGE_TYPES[f.type]) {
      skipped.push(`${f.name} (solo JPG, PNG, WebP o AVIF)`);
      continue;
    }
    if (f.size > MAX_IMAGE_BYTES) {
      skipped.push(`${f.name} (pesa demasiado: guárdala más pequeña, por debajo de 4 MB)`);
      continue;
    }
    const key = await storage().put(Buffer.from(await f.arrayBuffer()), { contentType: f.type, filename: f.name });
    await db.insert(t.productImages).values({ productId, storageKey: key, alt: p.name, sortOrder: order++ });
  }
  refresh();
  if (skipped.length) return { ok: false, message: `No se han subido: ${skipped.join(", ")}.` };
  return { ok: true, message: files.length === 1 ? "Foto subida" : `${files.length} fotos subidas` };
}

export async function deleteImage(imageId: number): Promise<Result> {
  await requireAdmin();
  const [img] = await db.select().from(t.productImages).where(eq(t.productImages.id, imageId));
  if (img) {
    await db.delete(t.productImages).where(eq(t.productImages.id, imageId));
    await storage().delete(img.storageKey);
  }
  refresh();
  return { ok: true, message: "Foto quitada" };
}

export async function makeMainImage(productId: number, imageId: number): Promise<Result> {
  await requireAdmin();
  const imgs = await db.select().from(t.productImages).where(eq(t.productImages.productId, productId));
  const ordered = [imgs.find((i) => i.id === imageId), ...imgs.filter((i) => i.id !== imageId).sort((a, b) => a.sortOrder - b.sortOrder)].filter(Boolean);
  for (const [i, img] of ordered.entries()) await db.update(t.productImages).set({ sortOrder: i }).where(eq(t.productImages.id, img!.id));
  refresh();
  return { ok: true, message: "Foto principal cambiada" };
}

/* ---------- Solicitudes ---------- */
export async function updateRequest(_: Result | null, fd: FormData): Promise<Result> {
  await requireAdmin();
  const id = Number(fd.get("id"));
  const status = str(fd, "status");
  if (!["nueva", "en-curso", "lista", "cerrada"].includes(status)) return { ok: false, message: "Elige un estado." };
  await db
    .update(t.requests)
    .set({ status: status as "nueva", adminNotes: str(fd, "adminNotes", 4000) || null, updatedAt: now() })
    .where(eq(t.requests.id, id));
  revalidatePath("/admin", "layout");
  return { ok: true, message: "Solicitud actualizada" };
}

export async function setRequestStatus(ids: number[], status: "nueva" | "en-curso" | "lista" | "cerrada"): Promise<Result> {
  await requireAdmin();
  if (ids.length) await db.update(t.requests).set({ status, updatedAt: now() }).where(inArray(t.requests.id, ids));
  revalidatePath("/admin", "layout");
  return { ok: true, message: "Estado cambiado" };
}

/* ---------- Tiendas ---------- */
export async function saveStore(_: Result | null, fd: FormData): Promise<Result> {
  await requireAdmin();
  const id = Number(fd.get("id"));
  const errors: Record<string, string> = {};
  const phone = str(fd, "phone", 30);
  if (phone.replace(/\D/g, "").length < 9) errors.phone = "Escribe el teléfono completo, con 9 cifras.";
  const whatsapp = str(fd, "whatsapp", 30);
  if (whatsapp && whatsapp.replace(/\D/g, "").length < 9) errors.whatsapp = "Escribe el número completo, o déjalo vacío.";
  const address = str(fd, "address", 200);
  if (!address) errors.address = "Escribe la dirección.";
  const postalCode = str(fd, "postalCode", 10);
  if (!/^\d{5}$/.test(postalCode)) errors.postalCode = "El código postal tiene 5 cifras.";
  const email = str(fd, "email", 120);
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) errors.email = "Ese correo no parece correcto.";

  const days = ["Mo", "Tu", "We", "Th", "Fr", "Sa", "Su"];
  const spec: { days: string[]; opens: string; closes: string }[] = [];
  for (const d of days) {
    if (fd.get(`open_${d}`) !== "on") continue;
    const o = str(fd, `opens_${d}`, 5);
    const c = str(fd, `closes_${d}`, 5);
    if (!/^\d{2}:\d{2}$/.test(o) || !/^\d{2}:\d{2}$/.test(c) || o >= c) {
      errors[`h_${d}`] = "Revisa las horas: la de cierre tiene que ser después de la de apertura.";
      continue;
    }
    const same = spec.find((x) => x.opens === o && x.closes === c);
    if (same) same.days.push(d);
    else spec.push({ days: [d], opens: o, closes: c });
  }
  const noticeUntil = str(fd, "noticeUntil", 10);
  if (noticeUntil && !/^\d{4}-\d{2}-\d{2}$/.test(noticeUntil)) errors.noticeUntil = "Elige una fecha.";
  if (Object.keys(errors).length) return { ok: false, message: "Revisa los campos marcados en rojo.", errors };

  await db
    .update(t.stores)
    .set({
      address,
      postalCode,
      phone,
      whatsapp: whatsapp || null,
      email: email || null,
      hours: str(fd, "hours", 600),
      hoursSpec: spec,
      mapsUrl: str(fd, "mapsUrl", 500) || null,
      notice: str(fd, "notice", 200) || null,
      noticeUntil: noticeUntil || null,
      updatedAt: now(),
    })
    .where(eq(t.stores.id, id));
  refresh();
  return { ok: true, message: "Datos de la tienda guardados. Ya se ven en la web." };
}

/* ---------- Banner ---------- */
export async function saveBanner(_: Result | null, fd: FormData): Promise<Result> {
  await requireAdmin();
  const errors: Record<string, string> = {};
  const title = str(fd, "title", 120);
  if (title.length < 3) errors.title = "Escribe el título del banner.";
  const ctaHref = str(fd, "ctaHref", 300) || (SHOW_PRICES ? "/ofertas" : "/tinta-y-toner");
  if (!ctaHref.startsWith("/") && !/^https:\/\//.test(ctaHref)) errors.ctaHref = "Pon una dirección de la web, por ejemplo /tinta-y-toner.";
  if (Object.keys(errors).length) return { ok: false, message: "Revisa los campos marcados en rojo.", errors };
  const values = {
    kicker: str(fd, "kicker", 40) || "Destacado",
    title,
    text: str(fd, "text", 300) || null,
    productId: Number(fd.get("productId")) || null,
    ctaLabel: str(fd, "ctaLabel", 40) || "Ver más",
    ctaHref,
    active: fd.get("active") === "on",
    updatedAt: now(),
  };
  const id = Number(fd.get("id"));
  if (id) await db.update(t.banners).set(values).where(eq(t.banners.id, id));
  else await db.insert(t.banners).values(values);
  refresh();
  return { ok: true, message: values.active ? "Banner guardado. Ya se ve en la portada." : "Banner guardado. Está desactivado y no se muestra." };
}

/* ---------- Categorías y marcas ---------- */
export async function saveCategory(_: Result | null, fd: FormData): Promise<Result> {
  await requireAdmin();
  const id = Number(fd.get("id")) || null;
  const name = str(fd, "name", 60);
  const section = str(fd, "section");
  if (name.length < 2) return { ok: false, message: "Escribe el nombre de la categoría.", errors: { name: "Escribe el nombre." } };
  if (!(SECTIONS as readonly string[]).includes(section)) return { ok: false, message: "Elige en qué apartado va." };
  const slug = slugify(name);
  const [dupe] = await db.select({ id: t.categories.id }).from(t.categories).where(eq(t.categories.slug, slug));
  if (dupe && dupe.id !== id) return { ok: false, message: `Ya hay una categoría que se llama "${name}".`, errors: { name: "Ya existe." } };
  const values = { name, slug, section: section as (typeof SECTIONS)[number], sortOrder: Number(fd.get("sortOrder")) || 0, updatedAt: now() };
  if (id) await db.update(t.categories).set(values).where(eq(t.categories.id, id));
  else await db.insert(t.categories).values(values);
  refresh();
  return { ok: true, message: id ? "Categoría guardada" : "Categoría creada" };
}

export async function deleteCategory(id: number): Promise<Result> {
  await requireAdmin();
  const used = await db.select({ id: t.products.id }).from(t.products).where(eq(t.products.categoryId, id)).limit(1);
  if (used.length) return { ok: false, message: "No se puede borrar: hay productos en esta categoría. Muévelos antes a otra." };
  await db.delete(t.categories).where(eq(t.categories.id, id));
  refresh();
  return { ok: true, message: "Categoría borrada" };
}

export async function saveBrand(_: Result | null, fd: FormData): Promise<Result> {
  await requireAdmin();
  const id = Number(fd.get("id")) || null;
  const name = str(fd, "name", 60);
  if (name.length < 2) return { ok: false, message: "Escribe el nombre de la marca.", errors: { name: "Escribe el nombre." } };
  const slug = slugify(name);
  const [dupe] = await db.select({ id: t.brands.id }).from(t.brands).where(eq(t.brands.slug, slug));
  if (dupe && dupe.id !== id) return { ok: false, message: `Ya hay una marca que se llama "${name}".`, errors: { name: "Ya existe." } };
  const values = { name, slug, isPrinterBrand: fd.get("isPrinterBrand") === "on", updatedAt: now() };
  if (id) await db.update(t.brands).set(values).where(eq(t.brands.id, id));
  else await db.insert(t.brands).values(values);
  refresh();
  return { ok: true, message: id ? "Marca guardada" : "Marca creada" };
}

export async function deleteBrand(id: number): Promise<Result> {
  await requireAdmin();
  const [used] = await db.select({ id: t.products.id }).from(t.products).where(eq(t.products.brandId, id)).limit(1);
  const [usedP] = await db.select({ id: t.printers.id }).from(t.printers).where(eq(t.printers.brandId, id)).limit(1);
  if (used || usedP) return { ok: false, message: "No se puede borrar: hay productos o impresoras de esta marca." };
  await db.delete(t.brands).where(eq(t.brands.id, id));
  refresh();
  return { ok: true, message: "Marca borrada" };
}

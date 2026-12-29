"use server";

import { revalidatePath } from "next/cache";
import { eq } from "drizzle-orm";
import { db, schema as t } from "@/db/client";
import { INK_COLORS } from "@/db/schema";
import { requireAdmin } from "./auth";
import { parseCsv, yes, COLUMNS } from "./csv";
import { SHOW_PRICES } from "@/lib/shop";
import { slugify, searchable, normalize } from "@/lib/slug";

type Row = Record<string, string>;
type Change = { line: number; action: "crear" | "actualizar"; name: string; changes: string[] };
export type ImportReport = {
  ok: boolean;
  message: string;
  creates: number;
  updates: number;
  unchanged: number;
  errors: { line: number; text: string }[];
  preview: Change[];
  applied?: boolean;
};

const cents = (v: string) => {
  const s = v.replace(/[€\s]/g, "").replace(/\.(?=\d{3}(\D|$))/g, "").replace(",", ".");
  if (!s) return null;
  const n = Number(s);
  return Number.isFinite(n) && n >= 0 ? Math.round(n * 100) : NaN;
};
const int = (v: string) => (v.trim() === "" ? null : /^\d+$/.test(v.trim()) ? Number(v.trim()) : NaN);

async function plan(text: string, apply: boolean): Promise<ImportReport> {
  await requireAdmin();
  const rows = parseCsv(text);
  const empty: ImportReport = { ok: false, message: "", creates: 0, updates: 0, unchanged: 0, errors: [], preview: [] };
  if (rows.length < 2) return { ...empty, message: "El archivo está vacío o no tiene filas de productos." };
  const header = rows[0].map((h) => normalize(h.trim()).replace(/\s+/g, "_"));
  if (!header.includes("referencia") || !header.includes("nombre"))
    return { ...empty, message: "No reconozco el archivo: la primera fila tiene que tener al menos las columnas «referencia» y «nombre». Lo más fácil es exportar el catálogo, cambiarlo y volver a subirlo." };
  const unknown = header.filter((h) => h && !(COLUMNS as readonly string[]).includes(h));

  const [cats, brands, products, stores, printers, allStock] = await Promise.all([
    db.select().from(t.categories),
    db.select().from(t.brands),
    db.select().from(t.products),
    db.select().from(t.stores),
    db.select({ id: t.printers.id, brandId: t.printers.brandId, model: t.printers.model, searchText: t.printers.searchText }).from(t.printers),
    db.select().from(t.stock),
  ]);
  const links = await db.select().from(t.productPrinters);
  const report: ImportReport = { ...empty, ok: true };
  if (unknown.length) report.errors.push({ line: 1, text: `Columnas que se ignoran: ${unknown.join(", ")}.` });

  const seenRefs = new Set<string>();
  for (let i = 1; i < rows.length; i++) {
    const line = i + 1;
    const r: Row = Object.fromEntries(header.map((h, j) => [h, (rows[i][j] ?? "").trim()]));
    const err = (text: string) => report.errors.push({ line, text: `${r.nombre || r.referencia || "Fila"}: ${text}` });
    if (!r.referencia || !r.nombre) {
      err("falta la referencia o el nombre.");
      continue;
    }
    if (seenRefs.has(r.referencia)) {
      err(`la referencia ${r.referencia} está repetida en el archivo.`);
      continue;
    }
    seenRefs.add(r.referencia);

    const existing = (r.id && products.find((p) => String(p.id) === r.id)) || products.find((p) => p.ref === r.referencia);
    const cat = r.categoria ? cats.find((c) => c.slug === slugify(r.categoria) || normalize(c.name) === normalize(r.categoria)) : undefined;
    if (r.categoria && !cat) {
      err(`no existe la categoría «${r.categoria}». Créala antes en Categorías y marcas.`);
      continue;
    }
    if (!existing && !cat) {
      err("para un producto nuevo hace falta la categoría.");
      continue;
    }
    const brand = r.marca ? brands.find((b) => normalize(b.name) === normalize(r.marca)) : undefined;
    if (r.marca && !brand) {
      err(`no existe la marca «${r.marca}». Créala antes en Categorías y marcas.`);
      continue;
    }
    const price = "precio" in r ? cents(r.precio) : undefined;
    const sale = "precio_oferta" in r ? cents(r.precio_oferta) : undefined;
    if (Number.isNaN(price) || Number.isNaN(sale)) {
      err("el precio tiene que ser un número, por ejemplo 12,90.");
      continue;
    }
    if (SHOW_PRICES && !existing && !price) {
      err("para un producto nuevo hace falta el precio.");
      continue;
    }
    const finalPrice = price ?? existing?.priceCents ?? 0;
    const finalSale = sale === undefined ? existing?.salePriceCents ?? null : sale;
    if (finalSale != null && finalSale >= finalPrice) {
      err("el precio de oferta tiene que ser más bajo que el precio.");
      continue;
    }
    const nums: Record<string, number | null | undefined> = {};
    let bad = false;
    for (const k of ["stock_fuengirola", "stock_marbella", "rendimiento_paginas", "bateria", "garantia_meses"]) {
      if (!(k in r)) continue;
      const n = int(r[k]);
      if (Number.isNaN(n)) {
        err(`«${k.replace(/_/g, " ")}» tiene que ser un número entero.`);
        bad = true;
      }
      nums[k] = n;
    }
    if (bad) continue;
    const tipo = r.tipo?.toLowerCase();
    if (tipo && tipo !== "original" && tipo !== "compatible") {
      err("el tipo tiene que ser «original» o «compatible».");
      continue;
    }
    if (r.color && !(INK_COLORS as readonly string[]).includes(r.color)) {
      err(`color no válido. Usa: ${INK_COLORS.join(", ")}.`);
      continue;
    }
    if (r.grado && !["A", "B", "C"].includes(r.grado.toUpperCase())) {
      err("el grado tiene que ser A, B o C.");
      continue;
    }

    // Impresoras: «HP DeskJet 2720e | Epson XP-2100»
    let printerIds: number[] | undefined;
    if ("impresoras" in r) {
      printerIds = [];
      for (const name of r.impresoras.split("|").map((s) => s.trim()).filter(Boolean)) {
        const hit = printers.find((p) => p.searchText === searchable(name));
        if (hit) printerIds.push(hit.id);
        else {
          const b = brands.find((b) => normalize(name).startsWith(normalize(b.name) + " "));
          if (!b) {
            err(`no reconozco la impresora «${name}»: empieza por la marca, p. ej. «HP DeskJet 2720e».`);
            bad = true;
            break;
          }
          const model = name.slice(b.name.length).trim();
          if (apply) {
            const [np] = await db
              .insert(t.printers)
              .values({ brandId: b.id, model, slug: slugify(`${b.name} ${model}`), searchText: searchable(`${b.name} ${model}`) })
              .onConflictDoNothing()
              .returning({ id: t.printers.id });
            if (np) {
              printers.push({ id: np.id, brandId: b.id, model, searchText: searchable(`${b.name} ${model}`) });
              printerIds.push(np.id);
            }
          }
        }
      }
      if (bad) continue;
    }

    const values = {
      ref: r.referencia,
      name: r.nombre,
      ...(cat && { categoryId: cat.id }),
      ...("marca" in r && { brandId: brand?.id ?? null }),
      ...(price != null && { priceCents: price }),
      ...(sale !== undefined && { salePriceCents: sale }),
      ...("tipo" in r && { supplyType: (tipo || null) as "original" | "compatible" | null }),
      ...("color" in r && { inkColor: (r.color || null) as (typeof INK_COLORS)[number] | null }),
      ...("rendimiento_paginas" in r && { yieldPages: nums.rendimiento_paginas ?? null }),
      ...("grado" in r && { grade: (r.grado.toUpperCase() || null) as "A" | "B" | "C" | null }),
      ...("bateria" in r && { batteryHealth: nums.bateria ?? null }),
      ...("garantia_meses" in r && { warrantyMonths: nums.garantia_meses ?? null }),
      ...("destacado" in r && { featured: yes(r.destacado) }),
      ...("visible" in r && { hidden: !yes(r.visible) }),
      ...("descripcion" in r && { description: r.descripcion || null }),
    };

    if (existing && printerIds) {
      const cur = links.filter((l) => l.productId === existing.id).map((l) => l.printerId).sort().join(",");
      const next = [...new Set(printerIds)].sort().join(",");
      const pending = r.impresoras.split("|").filter((s) => s.trim()).length > printerIds.length; // impresoras nuevas aún sin crear
      if (cur === next && !pending) printerIds = undefined;
    }

    // Qué cambia, en palabras
    const changes: string[] = [];
    const stockFor = (slug: string) => {
      const st = stores.find((s) => s.slug === slug);
      return st ? allStock.find((x) => x.productId === existing?.id && x.storeId === st.id)?.qty ?? 0 : 0;
    };
    if (existing) {
      if (values.name !== existing.name) changes.push("nombre");
      if (values.priceCents != null && values.priceCents !== existing.priceCents)
        changes.push(`precio ${(existing.priceCents / 100).toFixed(2).replace(".", ",")} → ${(values.priceCents / 100).toFixed(2).replace(".", ",")} €`);
      if ("salePriceCents" in values && values.salePriceCents !== existing.salePriceCents)
        changes.push(values.salePriceCents == null ? "quita la oferta" : `oferta ${(values.salePriceCents / 100).toFixed(2).replace(".", ",")} €`);
      for (const slug of ["fuengirola", "marbella"]) {
        const v = nums[`stock_${slug}`];
        if (v != null && v !== stockFor(slug)) changes.push(`stock ${slug[0].toUpperCase() + slug.slice(1)} ${stockFor(slug)} → ${v}`);
      }
      if ("hidden" in values && values.hidden !== existing.hidden) changes.push(values.hidden ? "se oculta" : "se hace visible");
      if ("featured" in values && values.featured !== existing.featured) changes.push(values.featured ? "pasa a destacado" : "deja de ser destacado");
      if (cat && cat.id !== existing.categoryId) changes.push(`categoría → ${cat.name}`);
      const other = (["description", "yieldPages", "grade", "batteryHealth", "warrantyMonths", "inkColor", "supplyType", "brandId"] as const).filter(
        (k) => k in values && (values as Record<string, unknown>)[k] !== existing[k],
      );
      if (other.length) changes.push("otros datos");
      if (printerIds) changes.push("impresoras compatibles");
      if (!changes.length) {
        report.unchanged++;
        continue;
      }
    }

    if (existing) report.updates++;
    else report.creates++;
    report.preview.push({ line, action: existing ? "actualizar" : "crear", name: r.nombre, changes });

    if (!apply) continue;
    let pid = existing?.id;
    const stamp = new Date().toISOString().replace("T", " ").slice(0, 19);
    if (existing) {
      await db.update(t.products).set({ ...values, updatedAt: stamp }).where(eq(t.products.id, existing.id));
    } else {
      let slug = slugify(r.nombre);
      for (let n = 2; products.some((p) => p.slug === slug); n++) slug = `${slugify(r.nombre)}-${n}`;
      const [np] = await db
        .insert(t.products)
        .values({ ...values, slug, priceCents: values.priceCents ?? 0, categoryId: cat!.id, artKind: cat!.section === "tinta-y-toner" ? (/t[oó]ner/i.test(r.nombre) ? "toner" : "cartridge") : "laptop" })
        .returning();
      products.push(np);
      pid = np.id;
    }
    for (const st of stores) {
      const v = nums[`stock_${st.slug}`];
      if (v == null && existing) continue;
      // Un 0 en un artículo por encargo no es un «agotado»: se queda sin fila de stock
      if (v === 0 && existing?.onOrder && !allStock.some((x) => x.productId === existing.id && x.storeId === st.id)) continue;
      await db
        .insert(t.stock)
        .values({ productId: pid!, storeId: st.id, qty: v ?? 0 })
        .onConflictDoUpdate({ target: [t.stock.productId, t.stock.storeId], set: { qty: v ?? 0, updatedAt: stamp } });
    }
    if (printerIds) {
      await db.delete(t.productPrinters).where(eq(t.productPrinters.productId, pid!));
      if (printerIds.length) await db.insert(t.productPrinters).values([...new Set(printerIds)].map((printerId) => ({ productId: pid!, printerId })));
    }
  }

  if (apply) revalidatePath("/", "layout");
  const blocking = report.errors.filter((e) => e.line > 1).length;
  const n = (k: number, one: string, many: string) => `${k} ${k === 1 ? one : many}`;
  const what = [report.creates && n(report.creates, "producto nuevo", "productos nuevos"), report.updates && n(report.updates, "producto actualizado", "productos actualizados")]
    .filter(Boolean)
    .join(" y ");
  report.message = apply
    ? `Hecho: ${what || "ningún cambio"}.${blocking ? ` ${n(blocking, "fila con errores no se ha importado", "filas con errores no se han importado")}.` : ""}`
    : report.creates + report.updates === 0
      ? "El archivo no cambia nada del catálogo."
      : `Al aplicar: ${what}.`;
  report.applied = apply;
  return report;
}

export async function previewImport(text: string) {
  return plan(text, false);
}
export async function applyImport(text: string) {
  return plan(text, true);
}

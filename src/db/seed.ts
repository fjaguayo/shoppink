/*
  Regenera la base de datos de demostración desde cero.
  Uso: npm run db:seed
  Borra TODOS los datos (productos, reservas, imágenes registradas…) y los vuelve a crear.
*/
import { rmSync } from "node:fs";
import { resolve } from "node:path";
import { createClient } from "@libsql/client";
import { drizzle } from "drizzle-orm/libsql";
import { migrate } from "./migrate";
import * as t from "./schema";
import { BRANDS, CATEGORIES, COPIER_PLANS, DEMO_REQUESTS, PRINTER_GROUPS, PRODUCTS, STORES, type SeedProduct } from "./seed-data";
import { hashPassword } from "../lib/auth/password";
import { searchable, slugify } from "../lib/slug";

/* Credenciales de demo: también están en el README. Se pueden cambiar con variables de entorno. */
const ADMIN_USER = process.env.ADMIN_USER ?? "tienda";
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD ?? "ShoppInk-demo-2026";

const cents = (eur: number) => Math.round(eur * 100);

function describe(p: SeedProduct, brand?: string): string {
  if (p.cat === "cartuchos-de-tinta" || p.cat === "toner") {
    const what = p.cat === "toner" ? "tóner" : "cartucho";
    const kind =
      p.type === "original"
        ? `${what[0].toUpperCase() + what.slice(1)} original de ${brand}, con la calidad y el rendimiento que indica el fabricante.`
        : `${what[0].toUpperCase() + what.slice(1)} compatible: una alternativa más barata al original.`;
    const pages = p.yield ? ` Rinde aproximadamente ${p.yield.toLocaleString("es-ES", { useGrouping: "always" } as Intl.NumberFormatOptions)} páginas (norma ISO, cobertura del 5 %).` : "";
    return `${kind}${pages} Si no sabes si sirve para tu impresora, consúltanos y lo comprobamos.`;
  }
  if (p.grade) {
    return `Equipo reacondicionado y revisado. Grado ${p.grade}. ${p.condition ?? ""} Garantía de ${p.warranty ?? 12} meses.`.trim();
  }
  return `${p.name}. Nuevo y precintado, con garantía de ${p.warranty ?? 36} meses.`;
}

async function main() {
  const url = process.env.DATABASE_URL ?? "file:./data/shoppink.db";
  await migrate(url);
  const client = createClient({ url, authToken: process.env.DATABASE_AUTH_TOKEN });
  await client.execute("PRAGMA foreign_keys = ON");
  const db = drizzle(client, { schema: t });

  console.log("Borrando datos…");
  for (const table of [
    t.adminSessions, t.adminUsers, t.requests, t.banners, t.copierPlans, t.productPrinters,
    t.printers, t.stock, t.productImages, t.products, t.brands, t.categories, t.stores,
  ]) {
    await db.delete(table);
  }
  await client.execute("DELETE FROM sqlite_sequence");
  // Fotos subidas en local: sin productos ya no sirven
  if ((process.env.STORAGE_DRIVER ?? "local") === "local") rmSync(resolve(process.env.UPLOADS_DIR ?? "data/uploads"), { recursive: true, force: true });

  console.log("Tiendas, categorías y marcas…");
  const storeRows = await db.insert(t.stores).values(STORES.map((s) => ({ ...s, hoursSpec: [...s.hoursSpec].map((h) => ({ ...h, days: [...h.days] })) }))).returning();
  const storeId = Object.fromEntries(storeRows.map((s) => [s.slug, s.id]));

  const catRows = await db
    .insert(t.categories)
    .values(CATEGORIES.map((c, i) => ({ ...c, sortOrder: i })))
    .returning();
  const catId = Object.fromEntries(catRows.map((c) => [c.slug, c.id]));

  const brandRows = await db
    .insert(t.brands)
    .values(BRANDS.map((b, i) => ({ name: b.name, slug: slugify(b.name), isPrinterBrand: !!b.printer, sortOrder: i })))
    .returning();
  const brandId = Object.fromEntries(brandRows.map((b) => [b.name, b.id]));

  console.log("Impresoras…");
  const printerIdsByGroup: Record<string, number[]> = {};
  const printerIdByKey = new Map<string, number>();
  for (const [group, [brand, models]] of Object.entries(PRINTER_GROUPS)) {
    printerIdsByGroup[group] = [];
    for (const model of models) {
      const key = `${brand}|${model}`;
      let id = printerIdByKey.get(key);
      if (!id) {
        const [row] = await db
          .insert(t.printers)
          .values({ brandId: brandId[brand], model, slug: slugify(`${brand} ${model}`), searchText: searchable(`${brand} ${model}`) })
          .returning({ id: t.printers.id });
        id = row.id;
        printerIdByKey.set(key, id);
      }
      printerIdsByGroup[group].push(id);
    }
  }

  console.log("Productos…");
  const productIdByRef = new Map<string, number>();
  const usedSlugs = new Set<string>();
  for (const p of PRODUCTS) {
    let slug = slugify(p.name);
    if (usedSlugs.has(slug)) slug = `${slug}-${slugify(p.ref)}`;
    usedSlugs.add(slug);
    const [row] = await db
      .insert(t.products)
      .values({
        slug,
        ref: p.ref,
        name: p.name,
        description: describe(p, p.brand),
        categoryId: catId[p.cat],
        brandId: p.brand ? brandId[p.brand] : null,
        priceCents: cents(p.price),
        salePriceCents: p.sale ? cents(p.sale) : null,
        supplyType: p.type ?? null,
        inkColor: p.ink ?? null,
        yieldPages: p.yield ?? null,
        grade: p.grade ?? null,
        batteryHealth: p.battery ?? null,
        conditionNotes: p.condition ?? null,
        warrantyMonths: p.warranty ?? (p.type ? 36 : null),
        specs: p.specs ?? null,
        artKind: p.art,
        featured: !!p.featured,
        hidden: !!p.hidden,
      })
      .returning({ id: t.products.id });
    productIdByRef.set(p.ref, row.id);

    await db.insert(t.stock).values([
      { productId: row.id, storeId: storeId.fuengirola, qty: p.stock[0] },
      { productId: row.id, storeId: storeId.marbella, qty: p.stock[1] },
    ]);

    const printerIds = [...new Set((p.printers ?? []).flatMap((g) => printerIdsByGroup[g]))];
    if (printerIds.length) {
      await db.insert(t.productPrinters).values(printerIds.map((printerId) => ({ productId: row.id, printerId })));
    }
  }

  console.log("Banner, planes de fotocopiadora y solicitudes de ejemplo…");
  await db.insert(t.banners).values({
    kicker: "Oferta de la semana",
    title: "Pack 4 cartuchos compatibles Epson 603XL",
    text: "Negro, cian, magenta y amarillo. Para Expression Home y WorkForce.",
    productId: productIdByRef.get("C-EP603XL-PK4"),
    ctaLabel: "Ver ofertas",
    ctaHref: "/ofertas",
  });
  await db.insert(t.copierPlans).values(COPIER_PLANS.map((c, i) => ({ ...c, sortOrder: i })));

  const priceOf = new Map(PRODUCTS.map((p) => [p.ref, p]));
  for (const r of DEMO_REQUESTS) {
    const items =
      "items" in r
        ? r.items.map(([ref, qty]) => {
            const p = priceOf.get(ref)!;
            return { productId: productIdByRef.get(ref)!, name: p.name, ref, qty, unitCents: cents(p.sale ?? p.price) };
          })
        : null;
    await db.insert(t.requests).values({
      kind: r.kind,
      status: r.status,
      name: r.name,
      phone: "phone" in r ? r.phone : null,
      email: "email" in r ? r.email : null,
      storeId: r.store ? storeId[r.store] : null,
      message: r.message,
      items,
      meta: "meta" in r ? { ...r.meta } : null,
      contactPreference: r.contactPreference,
    });
  }

  console.log("Usuario del panel…");
  await db.insert(t.adminUsers).values({
    username: ADMIN_USER,
    displayName: "Tienda",
    passwordHash: await hashPassword(ADMIN_PASSWORD),
  });

  const count = (sql: string) => client.execute(sql).then((r) => Number(r.rows[0][0]));
  console.log(
    `\nListo: ${await count("SELECT COUNT(*) FROM products")} productos, ` +
      `${await count("SELECT COUNT(*) FROM printers")} impresoras, ` +
      `${await count("SELECT COUNT(*) FROM product_printers")} compatibilidades, ` +
      `${await count("SELECT COUNT(*) FROM requests")} solicitudes.`,
  );
  client.close();
}

main().catch((e) => {
  console.error("No se ha podido regenerar la base de datos:\n", e);
  process.exit(1);
});

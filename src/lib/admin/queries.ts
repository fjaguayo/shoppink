import "server-only";
import { and, asc, desc, eq, sql } from "drizzle-orm";
import { db, schema as t } from "@/db/client";

export async function countNewRequests() {
  const [r] = await db.select({ n: sql<number>`count(*)` }).from(t.requests).where(eq(t.requests.status, "nueva"));
  return r?.n ?? 0;
}

/** Productos para la tabla del panel, con stock por tienda. */
export async function adminProducts() {
  const [rows, stockRows, stores, images] = await Promise.all([
    db
      .select({
        id: t.products.id,
        slug: t.products.slug,
        ref: t.products.ref,
        name: t.products.name,
        priceCents: t.products.priceCents,
        salePriceCents: t.products.salePriceCents,
        featured: t.products.featured,
        hidden: t.products.hidden,
        artKind: t.products.artKind,
        inkColor: t.products.inkColor,
        supplyType: t.products.supplyType,
        category: t.categories.name,
        categoryId: t.categories.id,
        section: t.categories.section,
        brand: t.brands.name,
        updatedAt: t.products.updatedAt,
      })
      .from(t.products)
      .innerJoin(t.categories, eq(t.products.categoryId, t.categories.id))
      .leftJoin(t.brands, eq(t.products.brandId, t.brands.id))
      .orderBy(asc(t.categories.sortOrder), asc(t.products.name)),
    db.select().from(t.stock),
    db.select({ id: t.stores.id, name: t.stores.name, slug: t.stores.slug }).from(t.stores).orderBy(asc(t.stores.sortOrder)),
    db.select({ productId: t.productImages.productId, key: t.productImages.storageKey }).from(t.productImages).orderBy(asc(t.productImages.sortOrder)),
  ]);
  return {
    stores,
    products: rows.map((r) => ({
      ...r,
      image: images.find((i) => i.productId === r.id)?.key ?? null,
      stock: stores.map((s) => ({ storeId: s.id, qty: stockRows.find((x) => x.productId === r.id && x.storeId === s.id)?.qty ?? 0 })),
    })),
  };
}
export type AdminProduct = Awaited<ReturnType<typeof adminProducts>>["products"][number];

export async function dashboard() {
  const [{ products, stores }, reqs] = await Promise.all([
    adminProducts(),
    db.select().from(t.requests).orderBy(desc(t.requests.createdAt)).limit(6),
  ]);
  const visible = products.filter((p) => !p.hidden);
  return {
    stores,
    total: products.length,
    hidden: products.length - visible.length,
    soldOut: visible.filter((p) => p.stock.every((x) => x.qty === 0)),
    low: visible.filter((p) => p.stock.some((x) => x.qty === 0) && p.stock.some((x) => x.qty > 0)),
    offers: visible.filter((p) => p.salePriceCents != null && p.salePriceCents < p.priceCents).length,
    latest: reqs,
    newCount: await countNewRequests(),
  };
}

export const listStores = () => db.select().from(t.stores).orderBy(asc(t.stores.sortOrder));
export const listCategories = () => db.select().from(t.categories).orderBy(asc(t.categories.sortOrder), asc(t.categories.name));
export const listBrands = () => db.select().from(t.brands).orderBy(asc(t.brands.sortOrder), asc(t.brands.name));

export async function usageCounts() {
  const [byCat, byBrand, printersByBrand] = await Promise.all([
    db.select({ id: t.products.categoryId, n: sql<number>`count(*)` }).from(t.products).groupBy(t.products.categoryId),
    db.select({ id: t.products.brandId, n: sql<number>`count(*)` }).from(t.products).groupBy(t.products.brandId),
    db.select({ id: t.printers.brandId, n: sql<number>`count(*)` }).from(t.printers).groupBy(t.printers.brandId),
  ]);
  return {
    cat: new Map(byCat.map((r) => [r.id, r.n])),
    brand: new Map(byBrand.map((r) => [r.id, r.n])),
    printerBrand: new Map(printersByBrand.map((r) => [r.id, r.n])),
  };
}

export async function getAdminProduct(id: number) {
  const [p] = await db.select().from(t.products).where(eq(t.products.id, id));
  if (!p) return null;
  const [stockRows, images, printers] = await Promise.all([
    db.select().from(t.stock).where(eq(t.stock.productId, id)),
    db.select().from(t.productImages).where(eq(t.productImages.productId, id)).orderBy(asc(t.productImages.sortOrder)),
    db
      .select({ id: t.printers.id, model: t.printers.model, brand: t.brands.name })
      .from(t.productPrinters)
      .innerJoin(t.printers, eq(t.productPrinters.printerId, t.printers.id))
      .innerJoin(t.brands, eq(t.printers.brandId, t.brands.id))
      .where(eq(t.productPrinters.productId, id))
      .orderBy(asc(t.brands.name), asc(t.printers.model)),
  ]);
  return { ...p, stock: stockRows, images, printers };
}

export async function listRequests(f: { status?: string; kind?: string }) {
  const conds = [];
  if (f.status) conds.push(eq(t.requests.status, f.status as never));
  if (f.kind) conds.push(eq(t.requests.kind, f.kind as never));
  return db
    .select({ r: t.requests, store: t.stores.name })
    .from(t.requests)
    .leftJoin(t.stores, eq(t.requests.storeId, t.stores.id))
    .where(conds.length ? and(...conds) : undefined)
    .orderBy(desc(t.requests.createdAt));
}

export async function getRequest(id: number) {
  const [row] = await db
    .select({ r: t.requests, store: t.stores })
    .from(t.requests)
    .leftJoin(t.stores, eq(t.requests.storeId, t.stores.id))
    .where(eq(t.requests.id, id));
  return row ?? null;
}

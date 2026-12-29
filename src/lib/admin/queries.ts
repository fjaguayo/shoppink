import "server-only";
import { and, asc, desc, eq, inArray, sql, type SQL } from "drizzle-orm";
import { db, schema as t } from "@/db/client";
import { normalize } from "@/lib/slug";

export async function countNewRequests() {
  const [r] = await db.select({ n: sql<number>`count(*)` }).from(t.requests).where(eq(t.requests.status, "nueva"));
  return r?.n ?? 0;
}

export const ADMIN_PAGE_SIZE = 50;
export type AdminFilter = { q?: string; cat?: string; view?: string; page?: number };

const stockSum = sql`(SELECT SUM(qty) FROM ${t.stock} WHERE ${t.stock.productId} = ${t.products.id})`;
const stockStores = sql`(SELECT COUNT(*) FROM ${t.stock} WHERE ${t.stock.productId} = ${t.products.id} AND qty > 0)`;
/*
  Los artículos de proveedor no tienen fila de stock hasta que la tienda anota unidades,
  así que no cuentan como «agotados»: nunca los ha habido en tienda.
*/
const soldOut = sql`${stockSum} = 0 AND ${t.products.onOrder} = 0`;
const missingSomewhere = sql`${stockSum} IS NOT NULL AND ${t.products.onOrder} = 0 AND ${stockStores} < (SELECT COUNT(*) FROM ${t.stores})`;

async function adminWhere(f: AdminFilter) {
  const conds: SQL[] = [];
  if (f.cat) conds.push(/^\d+$/.test(f.cat) ? eq(t.products.categoryId, Number(f.cat)) : eq(t.categories.section, f.cat as never));
  if (f.view === "agotados") conds.push(soldOut);
  if (f.view === "sin-stock") conds.push(missingSomewhere);
  if (f.view === "ofertas") conds.push(sql`${t.products.salePriceCents} < ${t.products.priceCents}`);
  if (f.view === "destacados") conds.push(eq(t.products.featured, true));
  if (f.view === "ocultos") conds.push(eq(t.products.hidden, true));
  const q = normalize(f.q ?? "");
  if (q) {
    // Sin acentos ni mayúsculas, como el buscador de la web
    const all = await db
      .select({ id: t.products.id, name: t.products.name, ref: t.products.ref, code: t.products.supplierCode, brand: t.brands.name })
      .from(t.products)
      .leftJoin(t.brands, eq(t.products.brandId, t.brands.id));
    const ids = all.filter((r) => normalize(`${r.name} ${r.ref} ${r.code ?? ""} ${r.brand ?? ""}`).includes(q)).map((r) => r.id);
    conds.push(sql`${t.products.id} IN (SELECT value FROM json_each(${JSON.stringify(ids)}))`);
  }
  return conds.length ? and(...conds) : undefined;
}

/** Una página de productos para la tabla del panel, con stock por tienda. */
export async function adminProducts(f: AdminFilter = {}, size = ADMIN_PAGE_SIZE) {
  const where = await adminWhere(f);
  const [[{ n: total }], stores] = await Promise.all([
    db.select({ n: sql<number>`COUNT(*)` }).from(t.products).innerJoin(t.categories, eq(t.products.categoryId, t.categories.id)).where(where),
    db.select({ id: t.stores.id, name: t.stores.name, slug: t.stores.slug }).from(t.stores).orderBy(asc(t.stores.sortOrder)),
  ]);
  const pages = Math.max(1, Math.ceil(total / size));
  const page = Math.min(Math.max(1, f.page ?? 1), pages);
  const rows = await db
    .select({
      id: t.products.id,
      slug: t.products.slug,
      ref: t.products.ref,
      name: t.products.name,
      priceCents: t.products.priceCents,
      salePriceCents: t.products.salePriceCents,
      featured: t.products.featured,
      hidden: t.products.hidden,
      onOrder: t.products.onOrder,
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
    .where(where)
    .orderBy(asc(t.categories.sortOrder), asc(t.products.name), asc(t.products.id))
    .limit(size)
    .offset((page - 1) * size);
  const ids = rows.map((r) => r.id);
  const [stockRows, images] = ids.length
    ? await Promise.all([
        db.select().from(t.stock).where(inArray(t.stock.productId, ids)),
        db
          .select({ productId: t.productImages.productId, key: t.productImages.storageKey })
          .from(t.productImages)
          .where(inArray(t.productImages.productId, ids))
          .orderBy(asc(t.productImages.sortOrder)),
      ])
    : [[], []];
  return {
    stores,
    total,
    page,
    pages,
    products: rows.map((r) => ({
      ...r,
      image: images.find((i) => i.productId === r.id)?.key ?? null,
      stock: stores.map((s) => ({ storeId: s.id, qty: stockRows.find((x) => x.productId === r.id && x.storeId === s.id)?.qty ?? 0 })),
    })),
  };
}
export type AdminProduct = Awaited<ReturnType<typeof adminProducts>>["products"][number];

export async function dashboard() {
  const [[c], restock, reqs, newCount] = await Promise.all([
    db
      .select({
        total: sql<number>`COUNT(*)`,
        hidden: sql<number>`COALESCE(SUM(${t.products.hidden}), 0)`,
        onOrder: sql<number>`COALESCE(SUM(${t.products.onOrder} = 1 AND ${t.products.hidden} = 0), 0)`,
        soldOut: sql<number>`COALESCE(SUM(${t.products.hidden} = 0 AND ${soldOut}), 0)`,
        offers: sql<number>`COALESCE(SUM(${t.products.hidden} = 0 AND ${t.products.salePriceCents} < ${t.products.priceCents}), 0)`,
      })
      .from(t.products),
    db
      .select({ id: t.products.id, name: t.products.name })
      .from(t.products)
      .where(and(eq(t.products.hidden, false), missingSomewhere))
      .orderBy(asc(stockStores), asc(t.products.name))
      .limit(8),
    db.select().from(t.requests).orderBy(desc(t.requests.createdAt)).limit(6),
    countNewRequests(),
  ]);
  const stores = await db.select({ id: t.stores.id, name: t.stores.name }).from(t.stores).orderBy(asc(t.stores.sortOrder));
  const stockRows = restock.length ? await db.select().from(t.stock).where(inArray(t.stock.productId, restock.map((p) => p.id))) : [];
  return {
    ...c,
    restock: restock.map((p) => ({
      ...p,
      missing: stores.filter((s) => !(stockRows.find((x) => x.productId === p.id && x.storeId === s.id)?.qty ?? 0)).map((s) => s.name),
      stores: stores.length,
    })),
    latest: reqs,
    newCount,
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

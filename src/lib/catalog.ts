import "server-only";
import { and, asc, desc, eq, gt, inArray, isNotNull, like, or, sql, type SQL } from "drizzle-orm";
import { db, schema as t } from "@/db/client";
import type { Section } from "@/db/schema";
import type { CardProduct } from "@/components/product/ProductCard";
import type { InkColor } from "@/components/product/ProductArt";
import { SHOW_PRICES } from "./shop";
import { normalize } from "./slug";
import { imageUrl } from "./storage";

/* ---------- Tipos de vista ---------- */
export type StoreStockView = { storeId: number; store: string; qty: number };

export type ProductView = Omit<CardProduct, "stock"> & {
  stock: StoreStockView[];
  id: number;
  description: string | null;
  categorySlug: string;
  categoryName: string;
  section: Section;
  brandSlug: string | null;
  warrantyMonths: number | null;
  batteryHealth: number | null;
  conditionNotes: string | null;
  specs: [string, string][] | null;
  inkColor: string | null;
  featured: boolean;
  hidden: boolean;
  images: { url: string; alt: string }[];
  totalStock: number;
};

const ART_INK: Record<string, InkColor> = {
  black: "black",
  "photo-black": "black",
  cyan: "cyan",
  magenta: "magenta",
  yellow: "yellow",
  tricolor: "tricolor",
  multipack: "tricolor",
};

const baseSelect = {
  id: t.products.id,
  slug: t.products.slug,
  ref: t.products.ref,
  name: t.products.name,
  description: t.products.description,
  priceCents: t.products.priceCents,
  salePriceCents: t.products.salePriceCents,
  supplyType: t.products.supplyType,
  inkColor: t.products.inkColor,
  yieldPages: t.products.yieldPages,
  grade: t.products.grade,
  batteryHealth: t.products.batteryHealth,
  conditionNotes: t.products.conditionNotes,
  warrantyMonths: t.products.warrantyMonths,
  specs: t.products.specs,
  artKind: t.products.artKind,
  featured: t.products.featured,
  hidden: t.products.hidden,
  onOrder: t.products.onOrder,
  categorySlug: t.categories.slug,
  categoryName: t.categories.name,
  section: t.categories.section,
  brandName: t.brands.name,
  brandSlug: t.brands.slug,
};

type Row = Awaited<ReturnType<typeof baseQuery>>[number];

function baseQuery(where?: SQL, order: SQL[] = [asc(t.products.name)], limit?: number) {
  const q = db
    .select(baseSelect)
    .from(t.products)
    .innerJoin(t.categories, eq(t.products.categoryId, t.categories.id))
    .leftJoin(t.brands, eq(t.products.brandId, t.brands.id))
    .where(where)
    .orderBy(...order);
  return limit ? q.limit(limit) : q;
}

async function hydrate(rows: Row[]): Promise<ProductView[]> {
  if (!rows.length) return [];
  const ids = rows.map((r) => r.id);
  const [stockRows, stores, imageRows] = await Promise.all([
    db.select({ productId: t.stock.productId, storeId: t.stock.storeId, qty: t.stock.qty }).from(t.stock).where(inArray(t.stock.productId, ids)),
    db.select({ storeId: t.stores.id, store: t.stores.name }).from(t.stores).orderBy(asc(t.stores.sortOrder)),
    db
      .select()
      .from(t.productImages)
      .where(inArray(t.productImages.productId, ids))
      .orderBy(asc(t.productImages.sortOrder)),
  ]);
  return rows.map((r): ProductView => {
    const imgs = imageRows.filter((i) => i.productId === r.id).map((i) => ({ url: imageUrl(i.storageKey), alt: i.alt }));
    // Los artículos de proveedor no tienen fila de stock hasta que la tienda recibe unidades
    const stock = stores.map((s) => ({ ...s, qty: stockRows.find((x) => x.productId === r.id && x.storeId === s.storeId)?.qty ?? 0 }));
    const sale = r.salePriceCents != null && r.salePriceCents < r.priceCents ? r.salePriceCents : null;
    return {
      id: r.id,
      slug: r.slug,
      ref: r.ref,
      name: r.name,
      brand: r.brandName ?? "",
      brandSlug: r.brandSlug,
      kind: r.artKind,
      ink: r.inkColor ? ART_INK[r.inkColor] : undefined,
      type: r.supplyType ?? undefined,
      price: (sale ?? r.priceCents) / 100,
      was: sale != null ? r.priceCents / 100 : null,
      stock,
      yieldPages: r.yieldPages ?? undefined,
      grade: r.grade ?? undefined,
      refurb: r.section === "reacondicionados",
      onOrder: r.onOrder,
      spec:
        r.grade && r.batteryHealth != null
          ? `Batería al ${r.batteryHealth} % · Garantía ${r.warrantyMonths ?? 12} meses`
          : r.grade
            ? `Garantía ${r.warrantyMonths ?? 12} meses`
            : undefined,
      description: r.description,
      categorySlug: r.categorySlug,
      categoryName: r.categoryName,
      section: r.section,
      warrantyMonths: r.warrantyMonths,
      batteryHealth: r.batteryHealth,
      conditionNotes: r.conditionNotes,
      specs: r.specs,
      inkColor: r.inkColor,
      featured: r.featured,
      hidden: r.hidden,
      images: imgs,
      image: imgs[0]?.url,
      totalStock: stock.reduce((a, b) => a + b.qty, 0),
    };
  });
}

/* ---------- Consultas públicas ---------- */
export type ProductFilter = {
  section?: Section;
  category?: string;
  brand?: string;
  type?: "original" | "compatible";
  color?: string;
  printerIds?: number[];
  grade?: "A" | "B" | "C";
  inStock?: boolean;
  offers?: boolean;
  q?: string;
  includeHidden?: boolean;
  sort?: "relevancia" | "precio-asc" | "precio-desc" | "nombre";
};

const effectivePrice = sql`COALESCE(${t.products.salePriceCents}, ${t.products.priceCents})`;

export async function listProducts(f: ProductFilter = {}, limit?: number) {
  const conds: SQL[] = [];
  if (!f.includeHidden) conds.push(eq(t.products.hidden, false));
  if (f.section) conds.push(eq(t.categories.section, f.section));
  if (f.category) conds.push(eq(t.categories.slug, f.category));
  if (f.brand) conds.push(eq(t.brands.slug, f.brand));
  if (f.type) conds.push(eq(t.products.supplyType, f.type));
  if (f.color) conds.push(eq(t.products.inkColor, f.color as never));
  if (f.offers) conds.push(and(isNotNull(t.products.salePriceCents), sql`${t.products.salePriceCents} < ${t.products.priceCents}`)!);
  if (f.printerIds) {
    conds.push(
      inArray(
        t.products.id,
        db
          .select({ id: t.productPrinters.productId })
          .from(t.productPrinters)
          .where(inArray(t.productPrinters.printerId, f.printerIds.length ? f.printerIds : [-1])),
      ),
    );
  }
  if (f.grade) conds.push(eq(t.products.grade, f.grade));
  if (f.inStock) conds.push(sql`(SELECT COALESCE(SUM(qty),0) FROM ${t.stock} WHERE ${t.stock.productId} = ${t.products.id}) > 0`);
  if (f.q) {
    // Búsqueda sin acentos ni mayúsculas ("toner" encuentra "Tóner"); se resuelve en memoria.
    // La descripción cuenta porque en algunos consumibles es donde vienen las impresoras.
    const words = normalize(f.q).split(" ").filter(Boolean);
    const all = await db
      .select({ id: t.products.id, name: t.products.name, ref: t.products.ref, description: t.products.description, brand: t.brands.name, cat: t.categories.name })
      .from(t.products)
      .innerJoin(t.categories, eq(t.products.categoryId, t.categories.id))
      .leftJoin(t.brands, eq(t.products.brandId, t.brands.id))
      .where(f.includeHidden ? undefined : eq(t.products.hidden, false));
    const ids = all
      .filter((r) => {
        const hay = normalize(`${r.name} ${r.ref} ${r.brand ?? ""} ${r.cat} ${r.description ?? ""}`);
        const compact = hay.replace(/ /g, "");
        return words.every((w) => hay.includes(w) || compact.includes(w));
      })
      .map((r) => r.id);
    // Con miles de artículos, una búsqueda amplia pasaría del máximo de variables de SQLite
    conds.push(sql`${t.products.id} IN (SELECT value FROM json_each(${JSON.stringify(ids)}))`);
  }
  const order: SQL[] =
    f.sort === "precio-asc"
      ? [asc(effectivePrice)]
      : f.sort === "precio-desc"
        ? [desc(effectivePrice)]
        : f.sort === "nombre"
          ? [asc(t.products.name)]
          : [desc(t.products.featured), desc(t.products.onOrder), asc(t.categories.sortOrder), asc(t.products.name)];
  return hydrate(await baseQuery(conds.length ? and(...conds) : undefined, order, limit));
}

/** Lo justo para filtrar, contar y ordenar un apartado entero sin traerse cada ficha. */
export type ProductIndex = Pick<
  ProductView,
  "id" | "name" | "brand" | "brandSlug" | "categorySlug" | "categoryName" | "type" | "inkColor" | "grade" | "featured" | "price" | "was" | "totalStock"
> & { onOrder: boolean };

export async function listIndex(f: { section?: Section; offers?: boolean }): Promise<ProductIndex[]> {
  const conds: SQL[] = [eq(t.products.hidden, false)];
  if (f.section) conds.push(eq(t.categories.section, f.section));
  if (f.offers) conds.push(sql`${t.products.salePriceCents} < ${t.products.priceCents}`);
  const [rows, stockRows] = await Promise.all([
    db
      .select({
        id: t.products.id,
        name: t.products.name,
        priceCents: t.products.priceCents,
        salePriceCents: t.products.salePriceCents,
        supplyType: t.products.supplyType,
        inkColor: t.products.inkColor,
        grade: t.products.grade,
        featured: t.products.featured,
        onOrder: t.products.onOrder,
        categorySlug: t.categories.slug,
        categoryName: t.categories.name,
        brandName: t.brands.name,
        brandSlug: t.brands.slug,
      })
      .from(t.products)
      .innerJoin(t.categories, eq(t.products.categoryId, t.categories.id))
      .leftJoin(t.brands, eq(t.products.brandId, t.brands.id))
      .where(and(...conds))
      .orderBy(asc(t.categories.sortOrder), asc(t.products.name)),
    db
      .select({ id: t.stock.productId, qty: sql<number>`SUM(${t.stock.qty})` })
      .from(t.stock)
      .where(gt(t.stock.qty, 0))
      .groupBy(t.stock.productId),
  ]);
  const qty = new Map(stockRows.map((s) => [s.id, Number(s.qty)]));
  return rows.map((r) => {
    const sale = r.salePriceCents != null && r.salePriceCents < r.priceCents ? r.salePriceCents : null;
    return {
      id: r.id,
      name: r.name,
      brand: r.brandName ?? "",
      brandSlug: r.brandSlug,
      categorySlug: r.categorySlug,
      categoryName: r.categoryName,
      type: r.supplyType ?? undefined,
      inkColor: r.inkColor,
      grade: r.grade ?? undefined,
      featured: r.featured,
      onOrder: r.onOrder,
      price: (sale ?? r.priceCents) / 100,
      was: sale != null ? r.priceCents / 100 : null,
      totalStock: qty.get(r.id) ?? 0,
    };
  });
}

/** Fichas completas de estos productos, en el mismo orden. */
export async function listByIds(ids: number[]) {
  if (!ids.length) return [];
  const byId = new Map((await hydrate(await baseQuery(inArray(t.products.id, ids)))).map((p) => [p.id, p]));
  return ids.map((id) => byId.get(id)).filter((p) => p !== undefined);
}

/** Cuántos productos visibles hay en cada categoría y desde qué precio (portada). */
export async function categoryCounts() {
  return db
    .select({
      slug: t.categories.slug,
      section: t.categories.section,
      n: sql<number>`COUNT(*)`,
      minCents: sql<number>`MIN(${effectivePrice})`,
    })
    .from(t.products)
    .innerJoin(t.categories, eq(t.products.categoryId, t.categories.id))
    .where(eq(t.products.hidden, false))
    .groupBy(t.categories.id);
}
export type CategoryCount = Awaited<ReturnType<typeof categoryCounts>>[number];

/** Reacondicionados de la portada: lo que hay en tienda primero y, si no, lo que se puede encargar. */
export async function listRefurbForHome(limit = 5) {
  const stocked = sql`(SELECT COALESCE(SUM(qty),0) FROM ${t.stock} WHERE ${t.stock.productId} = ${t.products.id}) > 0`;
  return hydrate(
    await baseQuery(
      and(
        eq(t.products.hidden, false),
        inArray(t.categories.slug, ["portatiles-reacondicionados", "sobremesa-reacondicionados", "moviles-reacondicionados"]),
        or(stocked, eq(t.products.onOrder, true)),
      ),
      [desc(stocked), ...(SHOW_PRICES ? [asc(effectivePrice)] : [desc(t.products.featured), asc(t.categories.sortOrder), asc(t.products.name)])],
      limit,
    ),
  );
}

export async function listFeatured(limit = 8) {
  return hydrate(
    await baseQuery(and(eq(t.products.hidden, false), eq(t.products.featured, true)), [desc(t.products.salePriceCents), asc(t.products.name)], limit),
  );
}

export async function getProduct(slug: string) {
  const [row] = await baseQuery(eq(t.products.slug, slug));
  if (!row) return null;
  const [p] = await hydrate([row]);
  const compatible = await db
    .select({ id: t.printers.id, model: t.printers.model, slug: t.printers.slug, brand: t.brands.name })
    .from(t.productPrinters)
    .innerJoin(t.printers, eq(t.productPrinters.printerId, t.printers.id))
    .innerJoin(t.brands, eq(t.printers.brandId, t.brands.id))
    .where(eq(t.productPrinters.productId, p.id))
    .orderBy(asc(t.printers.model));
  return { ...p, printers: compatible };
}

/** Busca impresoras por modelo ("2720", "deskjet 2720e", "xp2100"…). */
export async function searchPrinters(query: string, limit = 12) {
  const base = normalize(query);
  if (base.length < 2) return [];
  const words = base.split(" ");
  const compact = words.join("");
  // Coinciden todas las palabras ("deskjet 2720") o el modelo escrito junto ("xp2100")
  const conds = words.map((w) => like(t.printers.searchText, `%${w}%`));
  return db
    .select({
      id: t.printers.id,
      model: t.printers.model,
      slug: t.printers.slug,
      brand: t.brands.name,
      products: sql<number>`(SELECT COUNT(*) FROM ${t.productPrinters} pp JOIN ${t.products} p ON p.id = pp.product_id WHERE pp.printer_id = ${t.printers.id} AND p.hidden = 0)`,
    })
    .from(t.printers)
    .innerJoin(t.brands, eq(t.printers.brandId, t.brands.id))
    .where(or(and(...conds), like(t.printers.searchText, `%${compact}%`)))
    .orderBy(asc(t.brands.name), asc(t.printers.model))
    .limit(limit);
}

/** Ids de productos compatibles con alguna de estas impresoras. */
export async function productIdsForPrinters(printerIds: number[]) {
  if (!printerIds.length) return new Set<number>();
  const rows = await db
    .select({ id: t.productPrinters.productId })
    .from(t.productPrinters)
    .where(inArray(t.productPrinters.printerId, printerIds));
  return new Set(rows.map((r) => r.id));
}

export async function getPrinter(slug: string) {
  const [p] = await db
    .select({ id: t.printers.id, model: t.printers.model, slug: t.printers.slug, brand: t.brands.name })
    .from(t.printers)
    .innerJoin(t.brands, eq(t.printers.brandId, t.brands.id))
    .where(eq(t.printers.slug, slug));
  return p ?? null;
}

export const getStores = () => db.select().from(t.stores).orderBy(asc(t.stores.sortOrder));

export async function getActiveBanner() {
  const [b] = await db.select().from(t.banners).where(eq(t.banners.active, true)).orderBy(asc(t.banners.sortOrder)).limit(1);
  if (!b) return null;
  const [product] = b.productId ? await hydrate(await baseQuery(eq(t.products.id, b.productId))) : [];
  return { ...b, product: product ?? null };
}

export const getCategories = (section?: Section) =>
  db
    .select()
    .from(t.categories)
    .where(section ? eq(t.categories.section, section) : undefined)
    .orderBy(asc(t.categories.sortOrder));

export const getBrands = (printerOnly = false) =>
  db
    .select()
    .from(t.brands)
    .where(printerOnly ? eq(t.brands.isPrinterBrand, true) : undefined)
    .orderBy(asc(t.brands.sortOrder));

export const getCopierPlans = () => db.select().from(t.copierPlans).orderBy(asc(t.copierPlans.sortOrder));

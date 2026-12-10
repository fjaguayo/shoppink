import "server-only";
import { and, asc, desc, eq, inArray, isNotNull, like, or, sql, type SQL } from "drizzle-orm";
import { db, schema as t } from "@/db/client";
import type { Section } from "@/db/schema";
import type { CardProduct } from "@/components/product/ProductCard";
import type { InkColor } from "@/components/product/ProductArt";
import { normalize } from "./slug";
import { storage } from "./storage";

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
  const [stockRows, imageRows] = await Promise.all([
    db
      .select({ productId: t.stock.productId, qty: t.stock.qty, storeId: t.stores.id, store: t.stores.name })
      .from(t.stock)
      .innerJoin(t.stores, eq(t.stock.storeId, t.stores.id))
      .where(inArray(t.stock.productId, ids))
      .orderBy(asc(t.stores.sortOrder)),
    db
      .select()
      .from(t.productImages)
      .where(inArray(t.productImages.productId, ids))
      .orderBy(asc(t.productImages.sortOrder)),
  ]);
  const st = storage();
  return rows.map((r): ProductView => {
    const imgs = imageRows.filter((i) => i.productId === r.id).map((i) => ({ url: st.url(i.storageKey), alt: i.alt }));
    const stock = stockRows.filter((s) => s.productId === r.id).map(({ storeId, store, qty }) => ({ storeId, store, qty }));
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
    // Búsqueda sin acentos ni mayúsculas ("toner" encuentra "Tóner"); se resuelve en memoria
    const words = normalize(f.q).split(" ").filter(Boolean);
    const all = await db
      .select({ id: t.products.id, name: t.products.name, ref: t.products.ref, brand: t.brands.name, cat: t.categories.name })
      .from(t.products)
      .innerJoin(t.categories, eq(t.products.categoryId, t.categories.id))
      .leftJoin(t.brands, eq(t.products.brandId, t.brands.id));
    const ids = all
      .filter((r) => {
        const hay = normalize(`${r.name} ${r.ref} ${r.brand ?? ""} ${r.cat}`);
        const compact = hay.replace(/ /g, "");
        return words.every((w) => hay.includes(w) || compact.includes(w));
      })
      .map((r) => r.id);
    conds.push(inArray(t.products.id, ids.length ? ids : [-1]));
  }
  const order: SQL[] =
    f.sort === "precio-asc"
      ? [asc(effectivePrice)]
      : f.sort === "precio-desc"
        ? [desc(effectivePrice)]
        : f.sort === "nombre"
          ? [asc(t.products.name)]
          : [desc(t.products.featured), asc(t.categories.sortOrder), asc(t.products.name)];
  return hydrate(await baseQuery(conds.length ? and(...conds) : undefined, order, limit));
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

/** Precio mínimo "desde" para consumibles, usado en la portada. */
export async function minPrice(category: string) {
  const [r] = await db
    .select({ min: sql<number>`MIN(COALESCE(${t.products.salePriceCents}, ${t.products.priceCents}))` })
    .from(t.products)
    .innerJoin(t.categories, eq(t.products.categoryId, t.categories.id))
    .where(and(eq(t.categories.slug, category), eq(t.products.hidden, false)));
  return r?.min ? r.min / 100 : null;
}

export const getCopierPlans = () => db.select().from(t.copierPlans).orderBy(asc(t.copierPlans.sortOrder));

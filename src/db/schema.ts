/*
  Modelo de datos de la tienda.
  - Importes en céntimos (enteros) para no arrastrar decimales.
  - SQLite en local; el mismo esquema sirve para Turso (libSQL).
    Para Postgres basta con cambiar `sqlite-core` por `pg-core` (tipos equivalentes).
*/
import { sql } from "drizzle-orm";
import { index, integer, primaryKey, sqliteTable, text, uniqueIndex } from "drizzle-orm/sqlite-core";

const timestamps = {
  createdAt: text("created_at").notNull().default(sql`(datetime('now'))`),
  updatedAt: text("updated_at").notNull().default(sql`(datetime('now'))`),
};

/* ---------- Tiendas ---------- */
export const stores = sqliteTable("stores", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  slug: text("slug").notNull().unique(),
  name: text("name").notNull(),
  address: text("address").notNull(),
  postalCode: text("postal_code").notNull(),
  city: text("city").notNull(),
  province: text("province").notNull(),
  phone: text("phone").notNull(),
  whatsapp: text("whatsapp"),
  email: text("email"),
  /** Horario legible, una línea por franja: "L-V 9:30-14:00" */
  hours: text("hours").notNull(),
  /** Datos estructurados del horario para schema.org (JSON: [{days:["Mo",...],opens,closes}]) */
  hoursSpec: text("hours_spec", { mode: "json" }).$type<{ days: string[]; opens: string; closes: string }[]>(),
  lat: text("lat"),
  lng: text("lng"),
  mapsUrl: text("maps_url"),
  /** Aviso temporal: "Cerrado por vacaciones del 24 al 26" */
  notice: text("notice"),
  noticeUntil: text("notice_until"),
  sortOrder: integer("sort_order").notNull().default(0),
  ...timestamps,
});

/* ---------- Catálogo ---------- */
export const SECTIONS = ["tinta-y-toner", "informatica", "otros-productos", "reacondicionados"] as const;
export type Section = (typeof SECTIONS)[number];

export const categories = sqliteTable("categories", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  slug: text("slug").notNull().unique(),
  name: text("name").notNull(),
  section: text("section", { enum: SECTIONS }).notNull(),
  description: text("description"),
  sortOrder: integer("sort_order").notNull().default(0),
  ...timestamps,
});

export const brands = sqliteTable("brands", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  slug: text("slug").notNull().unique(),
  name: text("name").notNull(),
  /** Marca de impresoras: aparece en el filtro de tinta y tóner */
  isPrinterBrand: integer("is_printer_brand", { mode: "boolean" }).notNull().default(false),
  sortOrder: integer("sort_order").notNull().default(0),
  ...timestamps,
});

export const INK_COLORS = ["black", "cyan", "magenta", "yellow", "tricolor", "photo-black", "multipack"] as const;
export type InkColorDb = (typeof INK_COLORS)[number];
export const ART_KINDS = ["cartridge", "toner", "laptop", "phone", "console", "desktop"] as const;

export const products = sqliteTable(
  "products",
  {
    id: integer("id").primaryKey({ autoIncrement: true }),
    slug: text("slug").notNull().unique(),
    /** Referencia del fabricante o interna */
    ref: text("ref").notNull(),
    name: text("name").notNull(),
    description: text("description"),
    categoryId: integer("category_id")
      .notNull()
      .references(() => categories.id),
    brandId: integer("brand_id").references(() => brands.id),

    priceCents: integer("price_cents").notNull(),
    /** Precio de oferta. Si existe y es menor que el precio, la ficha muestra el anterior tachado. */
    salePriceCents: integer("sale_price_cents"),

    /* Consumibles */
    supplyType: text("supply_type", { enum: ["original", "compatible"] }),
    inkColor: text("ink_color", { enum: INK_COLORS }),
    yieldPages: integer("yield_pages"),

    /* Reacondicionados */
    grade: text("grade", { enum: ["A", "B", "C"] }),
    batteryHealth: integer("battery_health"),
    conditionNotes: text("condition_notes"),

    warrantyMonths: integer("warranty_months"),
    /** Características clave: [["Procesador","Intel Core i5-8350U"], ...] */
    specs: text("specs", { mode: "json" }).$type<[string, string][]>(),
    /** Dibujo por defecto mientras no haya foto */
    artKind: text("art_kind", { enum: ART_KINDS }).notNull().default("cartridge"),

    featured: integer("featured", { mode: "boolean" }).notNull().default(false),
    hidden: integer("hidden", { mode: "boolean" }).notNull().default(false),

    /** Artículos de tarifa de proveedor: de qué fichero vienen y su código allí (vacío en los creados a mano) */
    source: text("source"),
    supplierCode: text("supplier_code"),
    /** Se puede reservar sin stock en tienda: se pide al proveedor */
    onOrder: integer("on_order", { mode: "boolean" }).notNull().default(false),
    ...timestamps,
  },
  (t) => [
    index("products_category_idx").on(t.categoryId),
    index("products_brand_idx").on(t.brandId),
    uniqueIndex("products_supplier_idx").on(t.source, t.supplierCode),
  ],
);

export const productImages = sqliteTable(
  "product_images",
  {
    id: integer("id").primaryKey({ autoIncrement: true }),
    productId: integer("product_id")
      .notNull()
      .references(() => products.id, { onDelete: "cascade" }),
    /** Clave en la capa de almacenamiento (no una ruta del disco) */
    storageKey: text("storage_key").notNull(),
    alt: text("alt").notNull().default(""),
    sortOrder: integer("sort_order").notNull().default(0),
    ...timestamps,
  },
  (t) => [index("product_images_product_idx").on(t.productId)],
);

export const stock = sqliteTable(
  "stock",
  {
    productId: integer("product_id")
      .notNull()
      .references(() => products.id, { onDelete: "cascade" }),
    storeId: integer("store_id")
      .notNull()
      .references(() => stores.id, { onDelete: "cascade" }),
    qty: integer("qty").notNull().default(0),
    updatedAt: text("updated_at").notNull().default(sql`(datetime('now'))`),
  },
  (t) => [primaryKey({ columns: [t.productId, t.storeId] })],
);

/* ---------- Impresoras y compatibilidad ---------- */
export const printers = sqliteTable(
  "printers",
  {
    id: integer("id").primaryKey({ autoIncrement: true }),
    brandId: integer("brand_id")
      .notNull()
      .references(() => brands.id),
    /** Modelo tal como lo escribe el fabricante: "DeskJet 2720e" */
    model: text("model").notNull(),
    slug: text("slug").notNull().unique(),
    /** Texto normalizado para buscar: "hp deskjet 2720e deskjet2720e" */
    searchText: text("search_text").notNull(),
    ...timestamps,
  },
  (t) => [uniqueIndex("printers_brand_model_idx").on(t.brandId, t.model)],
);

export const productPrinters = sqliteTable(
  "product_printers",
  {
    productId: integer("product_id")
      .notNull()
      .references(() => products.id, { onDelete: "cascade" }),
    printerId: integer("printer_id")
      .notNull()
      .references(() => printers.id, { onDelete: "cascade" }),
  },
  (t) => [primaryKey({ columns: [t.productId, t.printerId] }), index("pp_printer_idx").on(t.printerId)],
);

/* ---------- Contenido editable ---------- */
export const banners = sqliteTable("banners", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  kicker: text("kicker").notNull().default("Oferta de la semana"),
  title: text("title").notNull(),
  text: text("text"),
  productId: integer("product_id").references(() => products.id, { onDelete: "set null" }),
  ctaLabel: text("cta_label").notNull().default("Ver ofertas"),
  ctaHref: text("cta_href").notNull().default("/ofertas"),
  active: integer("active", { mode: "boolean" }).notNull().default(true),
  sortOrder: integer("sort_order").notNull().default(0),
  ...timestamps,
});

export const copierPlans = sqliteTable("copier_plans", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  name: text("name").notNull(),
  monthlyCents: integer("monthly_cents").notNull(),
  includedPages: integer("included_pages").notNull(),
  /** Precio por copia extra en milésimas de euro (12 = 0,012 €) */
  extraPageMils: integer("extra_page_mils").notNull(),
  colorExtraPageMils: integer("color_extra_page_mils"),
  features: text("features", { mode: "json" }).$type<string[]>().notNull(),
  highlighted: integer("highlighted", { mode: "boolean" }).notNull().default(false),
  sortOrder: integer("sort_order").notNull().default(0),
});

/* ---------- Solicitudes que llegan desde la web ---------- */
export const REQUEST_KINDS = ["reserva", "consulta", "contacto", "fotocopiadora"] as const;
export const REQUEST_STATUS = ["nueva", "en-curso", "lista", "cerrada"] as const;

export const requests = sqliteTable(
  "requests",
  {
    id: integer("id").primaryKey({ autoIncrement: true }),
    kind: text("kind", { enum: REQUEST_KINDS }).notNull(),
    status: text("status", { enum: REQUEST_STATUS }).notNull().default("nueva"),
    name: text("name").notNull(),
    phone: text("phone"),
    email: text("email"),
    storeId: integer("store_id").references(() => stores.id),
    message: text("message"),
    /** Líneas de la reserva, con precio congelado en el momento de pedir */
    items: text("items", { mode: "json" }).$type<
      { productId: number; name: string; ref: string; qty: number; unitCents: number }[]
    >(),
    /** Datos extra según el tipo (fotocopiadora: plan, volumen mensual, empresa…) */
    meta: text("meta", { mode: "json" }).$type<Record<string, string>>(),
    contactPreference: text("contact_preference", { enum: ["telefono", "whatsapp", "email"] }),
    adminNotes: text("admin_notes"),
    ...timestamps,
  },
  (t) => [index("requests_status_idx").on(t.status)],
);

/* ---------- Acceso al panel ---------- */
export const adminUsers = sqliteTable("admin_users", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  username: text("username").notNull().unique(),
  displayName: text("display_name").notNull(),
  /** scrypt: "scrypt$<salt hex>$<hash hex>" */
  passwordHash: text("password_hash").notNull(),
  ...timestamps,
});

export const adminSessions = sqliteTable("admin_sessions", {
  /** Hash SHA-256 del token de la cookie (el token en claro nunca se guarda) */
  id: text("id").primaryKey(),
  userId: integer("user_id")
    .notNull()
    .references(() => adminUsers.id, { onDelete: "cascade" }),
  expiresAt: text("expires_at").notNull(),
  createdAt: text("created_at").notNull().default(sql`(datetime('now'))`),
});

export type Product = typeof products.$inferSelect;
export type Store = typeof stores.$inferSelect;
export type Category = typeof categories.$inferSelect;
export type Brand = typeof brands.$inferSelect;
export type Printer = typeof printers.$inferSelect;
export type RequestRow = typeof requests.$inferSelect;

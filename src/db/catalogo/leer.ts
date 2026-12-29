/*
  Convierte las tarifas de los proveedores en artículos de la tienda.
  Los precios de esos ficheros son de coste: aquí no se leen, así que no pueden llegar a la web.
*/
import { parseCsv } from "../../lib/admin/csv";
import { normalize } from "../../lib/slug";
import type { ART_KINDS, INK_COLORS } from "../schema";
import { DEPAU_FAMILIES, DEPAU_GROUPS, DIGALCO_GROUPS, DIGALCO_PATHS } from "./categorias";

export type Articulo = {
  source: "depau" | "digalco";
  code: string;
  ref: string;
  name: string;
  description: string | null;
  category: string;
  brand: string | null;
  supplyType: "original" | "compatible" | null;
  inkColor: (typeof INK_COLORS)[number] | null;
  yieldPages: number | null;
  conditionNotes: string | null;
  specs: [string, string][] | null;
  artKind: (typeof ART_KINDS)[number];
  /** El proveedor lo tenía disponible: se puede reservar por encargo */
  onOrder: boolean;
  image: string | null;
};

export type Lectura = { source: Articulo["source"]; items: Articulo[]; skipped: Record<string, number> };

type Row = Record<string, string>;

const toRows = (table: string[][]): Row[] => {
  const head = table[0].map((h) => h.trim());
  return table.slice(1).map((r) => Object.fromEntries(head.map((h, i) => [h, (r[i] ?? "").trim()])));
};

/** Reconoce el proveedor por la cabecera del fichero. */
export function leerTarifa(data: Buffer): Lectura {
  const start = data.subarray(0, 400).toString("latin1");
  if (start.startsWith("Codigo\tArticulo\t")) {
    // Tabulado y sin comillas: las " del texto son pulgadas
    const text = new TextDecoder("windows-1252").decode(data);
    return depau(toRows(text.split(/\r?\n/).filter((l) => l.trim()).map((l) => l.split("\t"))));
  }
  if (/^(\xEF\xBB\xBF)?sku,ean,name,/.test(start)) return digalco(toRows(parseCsv(data.toString("utf8"))));
  throw new Error("No reconozco el fichero: tiene que ser la tarifa de Depau o el catálogo de Digalco, sin cambiar las columnas.");
}

/* ---------- Depau ---------- */
function depau(rows: Row[]): Lectura {
  const items: Articulo[] = [];
  const skip = counter();
  for (const r of rows) {
    if (!r.Codigo || !r.Articulo) {
      skip.add("sin código o nombre");
      continue;
    }
    if (r.Estado === "Descatalogado") {
      skip.add("descatalogados");
      continue;
    }
    const family = r["Nombre Familia de Ventas"];
    const group = r["Nombre Grupo Familia Ventas"];
    let category = family in DEPAU_FAMILIES ? DEPAU_FAMILIES[family] : DEPAU_GROUPS[group];
    if (category === undefined) {
      skip.add(`familia sin categoría: ${group} / ${family}`);
      continue;
    }
    if (category === null) {
      skip.add("familias excluidas");
      continue;
    }
    const name = r.Articulo.replace(/\s*\/ /g, ", ").replace(/\s+/g, " ").trim();
    const supply = group === "Consumibles Originales" && category === "cartuchos-de-tinta";
    if (supply) category = supplyCategory(name);
    const maker = brandName(r.Fabricante);
    const printerBrand = supply ? printerBrandIn(name) : null;
    const ean = r.EAN13 || r.EAN;
    items.push({
      source: "depau",
      code: r.Codigo,
      ref: r["Part Number"] || r.Codigo,
      name,
      description: null,
      category,
      brand: printerBrand ?? maker,
      supplyType: supply ? (/reciclad|compatible/i.test(`${name} ${family}`) ? "compatible" : "original") : null,
      inkColor: supply ? inkIn(name) : null,
      yieldPages: supply ? Number(name.match(/(\d+) páginas/)?.[1]) || null : null,
      conditionNotes: null,
      specs: specs([
        ["Fabricante", printerBrand && maker !== printerBrand ? maker : null],
        ["EAN", /^\d{8,14}$/.test(ean) ? ean : null],
      ]),
      artKind: artFor(category),
      onOrder: Number(r.Stock) > 0,
      image: imageUrl(r.Imagen),
    });
  }
  return { source: "depau", items, skipped: skip.result };
}

/* ---------- Digalco ---------- */
const USED = ["Reacondicionado", "Tara"];

function digalco(rows: Row[]): Lectura {
  const items: Articulo[] = [];
  const skip = counter();
  const seen = new Set<string>();
  // El catálogo repite algunos artículos en francés e italiano: se queda la ficha en español
  const spanish = (r: Row) => r.condition === "Nuevo" || USED.includes(r.condition);
  for (const r of [...rows].sort((a, b) => Number(spanish(b)) - Number(spanish(a)))) {
    if (!r.sku || !r.name) {
      skip.add("sin código o nombre");
      continue;
    }
    if (seen.has(r.sku)) {
      skip.add("repetidos");
      continue;
    }
    seen.add(r.sku);
    const isNew = r.condition === "Nuevo";
    const path = r.category_path;
    const pair = DIGALCO_PATHS.find(([re]) => re.test(path))?.[1] ?? DIGALCO_GROUPS[path.split(" > ")[0]] ?? DIGALCO_GROUPS.Componentes;
    let category = pair[isNew ? 0 : 1];
    if (category === null) {
      skip.add("familias excluidas");
      continue;
    }
    const name = digalcoName(r.name);
    if (!name) {
      skip.add("sin código o nombre");
      continue;
    }
    const supply = path === "Consumibles";
    if (supply) category = supplyCategory(name);
    items.push({
      source: "digalco",
      code: r.sku,
      ref: r.sku,
      name,
      description: r.short_description.length > 3 ? inches(r.short_description) : null,
      category,
      brand: brandName(r.brand),
      supplyType: null, // el fichero no dice si el consumible es original o compatible
      inkColor: supply ? inkIn(name) : null,
      yieldPages: null,
      conditionNotes: r.condition === "Tara" ? "Equipo con tara. Pregúntanos qué defecto tiene antes de reservarlo." : null,
      specs: specs([
        ["Procesador", r.processor],
        ["Memoria", r.ram],
        ["Almacenamiento", r.storage],
        ["Gráfica", r.gpu.replace(/^Gráfica:\s*/, "")],
        ["Pantalla", r.display],
        ["Sistema operativo", r.os],
        ["Formato", r.form_factor],
        ["EAN", /^\d{8,14}$/.test(r.ean) ? r.ean : null],
      ]),
      artKind: artFor(category),
      onOrder: r.availability === "instock",
      image: imageUrl(r.image_url),
    });
  }
  return { source: "digalco", items, skipped: skip.result };
}

/** "HP ProDesk 400 G7 SFF | Reacondicionado | Core i5 3.2GHz" → "HP ProDesk 400 G7 SFF, Core i5 3.2GHz" */
export function digalcoName(raw: string) {
  const state = /[\s-]*\b(Reacondicionado|Recondicionado|Reconditionné|Ricondizionato|Nuevo|NUEVA|Tara)$/;
  const parts = raw
    .split("|")
    .map((p) => p.trim())
    .map((p) => p.replace(state, "").replace(state, "").trim())
    .filter(Boolean);
  const name = parts
    .join(", ")
    .replace(/^Consumible impresora\s+/, "")
    .replace(/^Opción (Portátil|Impresora|tablet|TPV)\s+/, "")
    .replace(/^Cable\s+Cable\b/, "Cable")
    .replace(/^Disco duro\s+Disco\b/, "Disco")
    .replace(/\s+/g, " ");
  if (!name) return "";
  return inches(name[0].toUpperCase() + name.slice(1));
}

/* ---------- Ayudas ---------- */
const inches = (s: string) => s.replace(/\s?''/g, '"');

function counter() {
  const result: Record<string, number> = {};
  return { result, add: (k: string) => void (result[k] = (result[k] ?? 0) + 1) };
}

function specs(list: [string, string | null | undefined][]) {
  const l = list.filter((x): x is [string, string] => !!x[1]).map(([k, v]): [string, string] => [k, inches(v)]);
  return l.length ? l : null;
}

/** Solo enlaces https a la foto; cualquier otra cosa se descarta. */
function imageUrl(raw: string) {
  return /^https:\/\/[^\s"'<>]+$/.test(raw) ? raw : null;
}

function supplyCategory(name: string) {
  if (/tambor|cinta|bote residual|rollo|mantenimiento|grapas|developer|revelador/i.test(name)) return "tambores-y-otros-consumibles";
  return /t[oó]ner/i.test(name) ? "toner" : "cartuchos-de-tinta";
}

const PRINTER_BRANDS = ["HP", "Canon", "Epson", "Brother", "Samsung", "Lexmark"];
/** En un compatible, la marca que busca el cliente es la de su impresora. */
export function printerBrandIn(name: string) {
  const target = name.match(/compatible con (.+)/i)?.[1] ?? name;
  return PRINTER_BRANDS.find((b) => new RegExp(`\\b${b}\\b`, "i").test(target)) ?? null;
}

export function inkIn(name: string): Articulo["inkColor"] {
  if (/tricolor/i.test(name) && !/negr/i.test(name)) return "tricolor";
  const found = (
    [
      ["black", /\bnegr[oa]\b/i],
      ["cyan", /\b(cian|cyan)\b/i],
      ["magenta", /\bmagenta\b/i],
      ["yellow", /\bamaril+[oa]\b/i],
    ] as const
  ).filter(([, re]) => re.test(name));
  if (found.length > 1 || /multipack|tricolor/i.test(name)) return "multipack";
  if (found[0]?.[0] === "black" && /negro foto|foto negro|photo/i.test(name)) return "photo-black";
  return found[0]?.[0] ?? null;
}

const ART: Record<string, Articulo["artKind"]> = {
  "cartuchos-de-tinta": "cartridge",
  toner: "toner",
  "tambores-y-otros-consumibles": "toner",
  portatiles: "laptop",
  "portatiles-reacondicionados": "laptop",
  smartphones: "phone",
  tablets: "phone",
  "moviles-reacondicionados": "phone",
  "accesorios-de-movil-y-tablet": "phone",
  consolas: "console",
};
const artFor = (category: string) => ART[category] ?? "desktop";

/* ---------- Marcas ---------- */
const NO_BRAND = new Set(["", "generic", "generico", "clonico", "hardware refurbished"]);
/** Nombres que no salen bien con la regla general, por su forma normalizada. */
const BRAND_NAMES: Record<string, string> = Object.fromEntries(
  [
    "ASUS", "TP-Link", "D-Link", "Nanocable", "HPE", "AISENS", "TooQ", "JBL", "ASRock", "SanDisk", "CyberPower", "MikroTik", "QNAP", "WD",
    "IIYAMA", "LogiLink", "OnePlus", "realme", "vivo", "OPPO", "HONOR", "AOPEN", "Insta360", "10POS", "DYMO", "Oral-B", "SBS Mobile", "3Com",
    "Cisco", "GETAC", "WACOM", "BenQ", "Eizo", "TCL", "KVX", "Muvit iO", "PetKit", "Tech One Tech",
  ].map((n) => [normalize(n), n]),
);
const BRAND_ALIAS: Record<string, string> = {
  dlink: "D-Link",
  "nano cable": "Nanocable",
  "hewlett packard enterprise": "HPE",
  "western digital": "WD",
  "ibm lenovo": "Lenovo",
};

export function brandName(raw: string): string | null {
  const key = normalize(raw);
  if (NO_BRAND.has(key) || key.endsWith(" compatible")) return null;
  if (BRAND_ALIAS[key]) return BRAND_ALIAS[key];
  if (BRAND_NAMES[key]) return BRAND_NAMES[key];
  if (raw !== raw.toUpperCase() || raw.length <= 3) return raw;
  return raw.toLowerCase().replace(/(^|[\s-])\p{L}/gu, (c) => c.toUpperCase());
}

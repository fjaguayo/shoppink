import type { ProductIndex } from "@/lib/catalog";
import { SHOW_PRICES } from "@/lib/shop";

/** Parámetros de la URL del catálogo (todos opcionales). */
export type CatalogParams = {
  cat?: string;
  marca?: string;
  tipo?: "original" | "compatible";
  color?: string;
  grado?: "A" | "B" | "C";
  impresora?: string;
  stock?: boolean;
  ofertas?: boolean;
  orden?: "relevancia" | "precio-asc" | "precio-desc" | "nombre";
  pagina?: number;
};

type Raw = Record<string, string | string[] | undefined>;
const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v)?.trim() || undefined;

export function parseParams(sp: Raw): CatalogParams {
  const tipo = one(sp.tipo);
  const grado = one(sp.grado)?.toUpperCase();
  const orden = one(sp.orden);
  const pagina = Number(one(sp.pagina));
  return {
    cat: one(sp.cat),
    marca: one(sp.marca),
    tipo: tipo === "original" || tipo === "compatible" ? tipo : undefined,
    color: one(sp.color),
    grado: grado === "A" || grado === "B" || grado === "C" ? grado : undefined,
    impresora: one(sp.impresora),
    stock: one(sp.stock) === "1",
    ofertas: one(sp.ofertas) === "1",
    orden: orden === "nombre" || (SHOW_PRICES && (orden === "precio-asc" || orden === "precio-desc")) ? orden : undefined,
    pagina: Number.isInteger(pagina) && pagina > 1 ? pagina : undefined,
  };
}

/** Construye la URL con un cambio aplicado (y vuelve a la primera página). */
export function withParam(base: string, p: CatalogParams, key: keyof CatalogParams, value?: string) {
  const q = new URLSearchParams();
  const next = { ...p, pagina: undefined, [key]: value };
  for (const [k, v] of Object.entries(next)) {
    if (v === undefined || v === false || v === "") continue;
    q.set(k, v === true ? "1" : String(v));
  }
  const s = q.toString();
  return s ? `${base}?${s}` : base;
}

export const COLOR_NAMES: Record<string, string> = {
  black: "Negro",
  "photo-black": "Negro foto",
  cyan: "Cian",
  magenta: "Magenta",
  yellow: "Amarillo",
  tricolor: "Tricolor",
  multipack: "Pack de colores",
};

type Key = "cat" | "marca" | "tipo" | "color" | "grado" | "impresora" | "stock" | "ofertas";

/** Aplica todos los filtros salvo los indicados en `skip` (para contar opciones). */
export function applyFilters(items: ProductIndex[], p: CatalogParams, printerSet: Set<number> | null, skip?: Key) {
  return items.filter(
    (it) =>
      (skip === "cat" || !p.cat || it.categorySlug === p.cat) &&
      (skip === "marca" || !p.marca || it.brandSlug === p.marca) &&
      (skip === "tipo" || !p.tipo || it.type === p.tipo) &&
      (skip === "color" || !p.color || it.inkColor === p.color) &&
      (skip === "grado" || !p.grado || it.grade === p.grado) &&
      (skip === "impresora" || !printerSet || printerSet.has(it.id)) &&
      (skip === "stock" || !p.stock || it.totalStock > 0) &&
      (skip === "ofertas" || !p.ofertas || !!it.was),
  );
}

export function sortItems(items: ProductIndex[], orden: CatalogParams["orden"]) {
  const list = [...items];
  if (orden === "precio-asc") list.sort((a, b) => a.price - b.price);
  else if (orden === "precio-desc") list.sort((a, b) => b.price - a.price);
  else if (orden === "nombre") list.sort((a, b) => a.name.localeCompare(b.name, "es"));
  else
    // Relevancia: primero lo que hay en tienda, luego lo que se puede encargar, destacados y ofertas
    list.sort(
      (a, b) =>
        Number(b.totalStock > 0) - Number(a.totalStock > 0) ||
        Number(b.onOrder) - Number(a.onOrder) ||
        Number(b.featured) - Number(a.featured) ||
        Number(!!b.was) - Number(!!a.was),
    );
  return list;
}

/** Cuenta cuántos productos hay por valor de un campo. */
export function countBy(items: ProductIndex[], get: (p: ProductIndex) => string | null | undefined) {
  const m = new Map<string, number>();
  for (const it of items) {
    const k = get(it);
    if (k) m.set(k, (m.get(k) ?? 0) + 1);
  }
  return m;
}

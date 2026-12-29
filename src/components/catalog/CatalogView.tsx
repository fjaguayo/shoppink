import Link from "next/link";
import type { Section } from "@/db/schema";
import { getPrinter, listByIds, listIndex, productIdsForPrinters, searchPrinters, type ProductIndex } from "@/lib/catalog";
import { SHOW_PRICES } from "@/lib/shop";
import { ProductCard } from "../product/ProductCard";
import { Icon } from "../ui/Icon";
import { Breadcrumbs } from "../ui/Breadcrumbs";
import { AutoForm, SortSelect } from "./AutoForm";
import { applyFilters, COLOR_NAMES, countBy, sortItems, withParam, type CatalogParams } from "./filters";
import s from "./CatalogView.module.css";

const PAGE_SIZE = 24;

export type CatalogConfig = {
  path: string;
  title: string;
  intro: string;
  section?: Section;
  /** Facetas que se muestran en este apartado */
  facets: ("cat" | "marca" | "tipo" | "color" | "grado" | "impresora")[];
  /** Fuerza solo ofertas (página /ofertas) */
  onlyOffers?: boolean;
};

type Option = { value: string; label: string; count: number };

export async function CatalogView({ config, params }: { config: CatalogConfig; params: CatalogParams }) {
  const p: CatalogParams = { ...params, ofertas: config.onlyOffers || params.ofertas };
  const all = await listIndex({ section: config.section, offers: config.onlyOffers });
  const anyStock = all.some((x) => x.totalStock > 0);

  // Impresora: por slug exacto (desde la ficha de impresora) o por texto libre
  let printerLabel: string | null = null;
  let printerSet: Set<number> | null = null;
  if (p.impresora && config.facets.includes("impresora")) {
    const exact = await getPrinter(p.impresora);
    const matches = exact ? [exact] : await searchPrinters(p.impresora, 30);
    printerSet = await productIdsForPrinters(matches.map((m) => m.id));
    printerLabel = exact ? `${exact.brand} ${exact.model}` : `«${p.impresora}»`;
  }

  const filtered = sortItems(applyFilters(all, p, printerSet), p.orden);
  const pages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const page = Math.min(p.pagina ?? 1, pages);
  const items = await listByIds(filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE).map((x) => x.id));

  const groups = buildGroups(all, p, printerSet, config.facets);
  const active = activeChips(p, config, groups, printerLabel);
  const formId = `filtros-${config.path.replace(/\W/g, "")}`;
  // Al cambiar la URL (p. ej. quitando un filtro) se vuelven a montar los campos con sus valores
  const stateKey = JSON.stringify(p);

  return (
    <main id="contenido" className={`wrap ${s.page}`}>
      <Breadcrumbs items={[{ name: "Inicio", path: "/" }, { name: config.title, path: config.path }]} />
      <header className={s.head}>
        <h1>{config.title}</h1>
        <p className={s.intro}>{config.intro}</p>
      </header>

      <div className={s.layout}>
        <details className={s.filters}>
          <summary className={s.filtersToggle}>
            <Icon name="menu" size={18} />
            Filtros{active.length > 0 && <span className={s.nActive}>{active.length}</span>}
          </summary>
          <AutoForm key={stateKey} action={config.path} id={formId} className={s.form}>

            {config.facets.includes("impresora") && (
              <fieldset className={s.group}>
                <legend>Tu impresora</legend>
                <div className={s.printerField}>
                  <label htmlFor={`${formId}-imp`} className="sr-only">
                    Modelo de impresora
                  </label>
                  <input id={`${formId}-imp`} name="impresora" defaultValue={p.impresora} placeholder="Ej.: DeskJet 2720e" autoComplete="off" />
                  <button type="submit">Filtrar</button>
                </div>
              </fieldset>
            )}

            {groups.map((g) => (
              <fieldset key={g.key} className={s.group}>
                <legend>{g.label}</legend>
                <ul>
                  <li>
                    <label className={s.option}>
                      <input type="radio" name={g.key} value="" defaultChecked={!p[g.key]} />
                      <span>Todas</span>
                    </label>
                  </li>
                  {g.options.map((o) => (
                    <li key={o.value}>
                      <label className={`${s.option} ${o.count === 0 ? s.empty : ""}`}>
                        <input type="radio" name={g.key} value={o.value} defaultChecked={p[g.key] === o.value} />
                        <span>{o.label}</span>
                        <span className={s.n}>{o.count}</span>
                      </label>
                    </li>
                  ))}
                </ul>
              </fieldset>
            ))}

            {(anyStock || p.stock || SHOW_PRICES) && <fieldset className={s.group}>
              <legend>Disponibilidad</legend>
              {(anyStock || p.stock) && (
                <label className={s.option}>
                  <input type="checkbox" name="stock" value="1" defaultChecked={p.stock} />
                  <span>Solo con stock en tienda</span>
                </label>
              )}
              {SHOW_PRICES && !config.onlyOffers && (
                <label className={s.option}>
                  <input type="checkbox" name="ofertas" value="1" defaultChecked={p.ofertas} />
                  <span>Solo ofertas</span>
                </label>
              )}
            </fieldset>}

            <noscript>
              <button type="submit" className={s.apply}>
                Aplicar filtros
              </button>
            </noscript>
          </AutoForm>
        </details>

        <section className={s.results} aria-labelledby="resultados">
          <div className={s.toolbar}>
            <h2 id="resultados" className={s.count} aria-live="polite">
              {filtered.length.toLocaleString("es-ES", { useGrouping: "always" } as Intl.NumberFormatOptions)} {filtered.length === 1 ? "producto" : "productos"}
            </h2>
            <div className={s.sort}>
              <label htmlFor={`${formId}-orden`}>Ordenar por</label>
              <SortSelect key={stateKey} id={`${formId}-orden`} name="orden" form={formId} defaultValue={p.orden ?? ""}>
                <option value="">Recomendados</option>
                {SHOW_PRICES && <option value="precio-asc">Precio: de menor a mayor</option>}
                {SHOW_PRICES && <option value="precio-desc">Precio: de mayor a menor</option>}
                <option value="nombre">Nombre</option>
              </SortSelect>
            </div>
          </div>

          {active.length > 0 && (
            <ul className={s.chips} aria-label="Filtros aplicados">
              {active.map((c) => (
                <li key={c.key}>
                  <Link href={c.href} className={s.chip}>
                    {c.label}
                    <Icon name="close" size={14} label={`Quitar filtro ${c.label}`} />
                  </Link>
                </li>
              ))}
              <li>
                <Link href={config.path} className={s.clear}>
                  Quitar todos
                </Link>
              </li>
            </ul>
          )}

          {items.length ? (
            <ul className={s.grid}>
              {items.map((it) => (
                <li key={it.id}>
                  <ProductCard p={it} />
                </li>
              ))}
            </ul>
          ) : (
            <div className={s.none}>
              <h3>No hay productos con estos filtros</h3>
              <p>
                Prueba a quitar alguno, o pregúntanos: muchas referencias las conseguimos en 24-48 horas. Llama a Fuengirola (
                <a href="tel:+34951254351">951 25 43 51</a>) o Marbella (<a href="tel:+34951258689">951 25 86 89</a>).
              </p>
              <Link href={config.path} className={s.clear}>
                Quitar todos los filtros
              </Link>
            </div>
          )}

          {pages > 1 && (
            <nav className={s.pager} aria-label="Páginas">
              {pageList(page, pages).map((n, i) => n === null ? (
                <span key={`hueco-${i}`} className={s.gap} aria-hidden="true">…</span>
              ) : (
                <Link
                  key={n}
                  href={withParam(config.path, p, "pagina", n > 1 ? String(n) : undefined)}
                  aria-current={n === page ? "page" : undefined}
                >
                  <span className="sr-only">Página </span>
                  {n}
                </Link>
              ))}
            </nav>
          )}
        </section>
      </div>
    </main>
  );
}

/** Primera, última y las de alrededor de la actual; null es un hueco. */
function pageList(page: number, pages: number): (number | null)[] {
  const shown = [...new Set([1, page - 2, page - 1, page, page + 1, page + 2, pages])].filter((n) => n >= 1 && n <= pages).sort((a, b) => a - b);
  return shown.flatMap((n, i) => (i > 0 && n - shown[i - 1] > 1 ? [null, n] : [n]));
}

type Group = { key: "cat" | "marca" | "tipo" | "color" | "grado"; label: string; options: Option[] };

function buildGroups(all: ProductIndex[], p: CatalogParams, printerSet: Set<number> | null, facets: CatalogConfig["facets"]): Group[] {
  const groups: Group[] = [];
  const opts = (key: Group["key"], get: (x: ProductIndex) => string | null | undefined, label: (v: string, sample: ProductIndex) => string) => {
    const pool = applyFilters(all, p, printerSet, key);
    const counts = countBy(pool, get);
    const seen = new Map<string, ProductIndex>();
    for (const it of all) {
      const v = get(it);
      if (v && !seen.has(v)) seen.set(v, it);
    }
    return [...seen.entries()].map(([v, sample]) => ({ value: v, label: label(v, sample), count: counts.get(v) ?? 0 }));
  };
  if (facets.includes("cat")) {
    const o = opts("cat", (x) => x.categorySlug, (_, x) => x.categoryName);
    if (o.length > 1) groups.push({ key: "cat", label: "Categoría", options: o });
  }
  if (facets.includes("grado") && all.some((x) => x.grade))
    groups.push({
      key: "grado",
      label: "Estado",
      options: opts("grado", (x) => x.grade, (v) => `Grado ${v} · ${{ A: "como nuevo", B: "marcas leves", C: "marcas visibles" }[v as "A"]}`).sort((a, b) =>
        a.value.localeCompare(b.value),
      ),
    });
  if (facets.includes("tipo"))
    groups.push({
      key: "tipo",
      label: "Tipo",
      options: opts("tipo", (x) => x.type, (v) => (v === "original" ? "Original de la marca" : "Compatible")),
    });
  if (facets.includes("marca"))
    groups.push({ key: "marca", label: "Marca", options: opts("marca", (x) => x.brandSlug, (_, x) => x.brand).sort((a, b) => a.label.localeCompare(b.label, "es")) });
  if (facets.includes("color")) {
    const order = Object.keys(COLOR_NAMES);
    groups.push({
      key: "color",
      label: "Color",
      options: opts("color", (x) => x.inkColor, (v) => COLOR_NAMES[v] ?? v).sort((a, b) => order.indexOf(a.value) - order.indexOf(b.value)),
    });
  }
  return groups;
}

function activeChips(p: CatalogParams, config: CatalogConfig, groups: Group[], printerLabel: string | null) {
  const chips: { key: string; label: string; href: string }[] = [];
  for (const g of groups) {
    const v = p[g.key];
    if (!v) continue;
    const label = g.options.find((o) => o.value === v)?.label ?? v;
    chips.push({ key: g.key, label, href: withParam(config.path, p, g.key) });
  }
  if (printerLabel) chips.push({ key: "impresora", label: `Para ${printerLabel}`, href: withParam(config.path, p, "impresora") });
  if (p.stock) chips.push({ key: "stock", label: "Con stock", href: withParam(config.path, p, "stock") });
  if (p.ofertas && !config.onlyOffers) chips.push({ key: "ofertas", label: "Ofertas", href: withParam(config.path, p, "ofertas") });
  return chips;
}

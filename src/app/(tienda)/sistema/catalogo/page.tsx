import type { Metadata } from "next";
import { connection } from "next/server";
import { Badge, formatEur } from "@/components/ui/ui";
import { listProducts, searchPrinters } from "@/lib/catalog";
import type { Section } from "@/db/schema";
import s from "./catalogo.module.css";

export const metadata: Metadata = {
  title: "Revisión del catálogo de demo",
  robots: { index: false, follow: false },
};

const SECTION_NAMES: Record<Section, string> = {
  "tinta-y-toner": "Tinta y tóner",
  informatica: "Informática",
  "otros-productos": "Otros productos",
  reacondicionados: "Reacondicionados",
};

export default async function CatalogoPage({ searchParams }: PageProps<"/sistema/catalogo">) {
  await connection();
  const { impresora } = await searchParams;
  const query = typeof impresora === "string" ? impresora : "DeskJet 2720e";
  const [products, printers] = await Promise.all([listProducts({ includeHidden: true }, 300), searchPrinters(query)]);

  const bySection = Object.keys(SECTION_NAMES).map((sec) => ({
    sec: sec as Section,
    items: products.filter((p) => p.section === sec),
  }));
  const offers = products.filter((p) => p.was).length;
  const soldOut = products.filter((p) => p.totalStock === 0).length;
  const partial = products.filter((p) => p.totalStock > 0 && p.stock.some((x) => x.qty === 0)).length;

  return (
    <>
      <main id="contenido" className={`wrap ${s.page}`}>
        <header className={s.intro}>
          <p className="eyebrow">Fase 2 · Datos de demostración</p>
          <h1>Catálogo de demo</h1>
          <p className={s.lede}>
            Los primeros 300 productos de la base de datos (al empezar, los de <code>npm run db:seed</code>). Página interna de revisión: no
            se enlaza desde la web ni la indexan los buscadores.
          </p>
          <dl className={s.stats}>
            <div>
              <dt>Productos</dt>
              <dd>{products.length}</dd>
            </div>
            <div>
              <dt>En oferta</dt>
              <dd>{offers}</dd>
            </div>
            <div>
              <dt>Sin stock en una tienda</dt>
              <dd>{partial}</dd>
            </div>
            <div>
              <dt>Agotados</dt>
              <dd>{soldOut}</dd>
            </div>
          </dl>
        </header>

        <section className={s.finder} aria-labelledby="finder-title">
          <h2 id="finder-title">Prueba del buscador por impresora</h2>
          <form className={s.finderForm}>
            <label htmlFor="impresora">Modelo</label>
            <input id="impresora" name="impresora" defaultValue={query} />
            <button type="submit">Buscar</button>
          </form>
          {printers.length ? (
            <ul className={s.printers}>
              {printers.map((p) => (
                <li key={p.id}>
                  <b>
                    {p.brand} {p.model}
                  </b>
                  <span>
                    {p.products} {p.products === 1 ? "consumible compatible" : "consumibles compatibles"}
                  </span>
                </li>
              ))}
            </ul>
          ) : (
            <p className={s.empty}>No hay ninguna impresora que coincida con «{query}».</p>
          )}
        </section>

        {bySection.map(({ sec, items }) => (
          <section key={sec} aria-labelledby={`h-${sec}`} className={s.section}>
            <h2 id={`h-${sec}`}>
              {SECTION_NAMES[sec]} <span className={s.count}>{items.length}</span>
            </h2>
            <div className={s.tableWrap} tabIndex={0} role="region" aria-label={`Tabla de ${SECTION_NAMES[sec]}`}>
              <table className={s.table}>
                <thead>
                  <tr>
                    <th scope="col">Producto</th>
                    <th scope="col">Categoría</th>
                    <th scope="col">Tipo</th>
                    <th scope="col" className={s.num}>
                      Precio
                    </th>
                    <th scope="col" className={s.num}>
                      Fuengirola
                    </th>
                    <th scope="col" className={s.num}>
                      Marbella
                    </th>
                    <th scope="col">Detalle</th>
                  </tr>
                </thead>
                <tbody>
                  {items.map((p) => (
                    <tr key={p.id}>
                      <td>
                        <span className={s.name}>{p.name}</span>
                        <span className={s.ref}>
                          {p.brand} · Ref. {p.ref}
                        </span>
                      </td>
                      <td>{p.categoryName}</td>
                      <td>
                        {p.type ? (
                          <Badge tone={p.type}>{p.type === "original" ? "Original" : "Compatible"}</Badge>
                        ) : p.grade ? (
                          <Badge tone="refurb">Grado {p.grade}</Badge>
                        ) : (
                          <Badge>Nuevo</Badge>
                        )}
                      </td>
                      <td className={s.num}>
                        <b>{formatEur(p.price)}</b>
                        {p.was && <s className={s.was}>{formatEur(p.was)}</s>}
                      </td>
                      {p.stock.map((st) => (
                        <td key={st.store} className={`${s.num} ${st.qty === 0 ? s.zero : ""}`}>
                          {st.qty}
                        </td>
                      ))}
                      <td>
                        <div className={s.detail}>
                        {p.yieldPages ? `${p.yieldPages.toLocaleString("es-ES", { useGrouping: "always" } as Intl.NumberFormatOptions)} págs.` : ""}
                        {p.batteryHealth != null ? `Batería ${p.batteryHealth} %` : ""}
                        {p.featured && <Badge tone="new">Destacado</Badge>}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        ))}
      </main>
    </>
  );
}

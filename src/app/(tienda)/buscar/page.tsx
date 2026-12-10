import Link from "next/link";
import { redirect } from "next/navigation";
import { listProducts, searchPrinters } from "@/lib/catalog";
import { normalize } from "@/lib/slug";
import { pageMeta } from "@/lib/site";
import { ProductCard } from "@/components/product/ProductCard";
import { Icon } from "@/components/ui/Icon";
import s from "./buscar.module.css";

export const metadata = pageMeta({ title: "Buscar", path: "/buscar", noindex: true });

const first = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v)?.trim() ?? "";

export default async function BuscarPage({ searchParams }: PageProps<"/buscar">) {
  const sp = await searchParams;
  const fromFinder = !!first(sp.impresora);
  const term = (first(sp.impresora) || first(sp.q)).slice(0, 80);

  const printers = term.length >= 2 ? await searchPrinters(term, 30) : [];

  // Desde el buscador de impresoras: si hay una sola coincidencia (o una exacta), directo a su página
  if (fromFinder) {
    const n = normalize(term);
    const exact = printers.find((p) => normalize(`${p.brand} ${p.model}`) === n || normalize(p.model) === n);
    if (exact || printers.length === 1) redirect(`/impresora/${(exact ?? printers[0]).slug}`);
  }

  const products = term.length >= 2 ? await listProducts({ q: term }, 48) : [];

  return (
    <main id="contenido" className={`wrap ${s.page}`}>
      <header className={s.head}>
        <h1>{term ? <>Resultados para «{term}»</> : "Buscar"}</h1>
        <form action="/buscar" role="search" aria-label="Buscar de nuevo" className={s.form}>
          <label htmlFor="q-page" className="sr-only">
            Buscar productos o modelo de impresora
          </label>
          <input id="q-page" name="q" type="search" defaultValue={term} placeholder="Producto, referencia o impresora" />
          <button type="submit">
            <Icon name="search" size={18} />
            Buscar
          </button>
        </form>
      </header>

      {printers.length > 0 && (
        <section aria-labelledby="h-imp" className={s.block}>
          <h2 id="h-imp">
            {fromFinder ? "¿Cuál es tu impresora?" : "Impresoras"} <span className={s.n}>{printers.length}</span>
          </h2>
          <ul className={s.printers}>
            {printers.map((p) => (
              <li key={p.id}>
                <Link href={`/impresora/${p.slug}`} className={s.printer}>
                  <Icon name="printer" size={22} />
                  <span>
                    <span className={s.pBrand}>{p.brand}</span> <b>{p.model}</b>
                  </span>
                  <span className={s.pCount}>
                    {p.products} {p.products === 1 ? "consumible" : "consumibles"}
                  </span>
                  <Icon name="chevron" size={18} />
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      {products.length > 0 && (
        <section aria-labelledby="h-prod" className={s.block}>
          <h2 id="h-prod">
            Productos <span className={s.n}>{products.length}</span>
          </h2>
          <ul className={s.grid}>
            {products.map((p) => (
              <li key={p.id}>
                <ProductCard p={p} />
              </li>
            ))}
          </ul>
        </section>
      )}

      {term.length >= 2 && !printers.length && !products.length && (
        <div className={s.none}>
          <h2>No hemos encontrado nada con «{term}»</h2>
          <ul>
            <li>Revisa cómo está escrito, o busca solo el número del modelo (por ejemplo, «2720» en lugar de «DeskJet 2720e»).</li>
            <li>El modelo suele estar en la parte delantera de la impresora o en una etiqueta debajo de la tapa.</li>
            <li>
              Llámanos y te lo miramos: Fuengirola <a href="tel:+34951254351">951 25 43 51</a> · Marbella{" "}
              <a href="tel:+34951258689">951 25 86 89</a>.
            </li>
          </ul>
        </div>
      )}
    </main>
  );
}

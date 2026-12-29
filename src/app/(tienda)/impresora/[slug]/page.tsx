import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getPrinter, listProducts } from "@/lib/catalog";
import { pageMeta } from "@/lib/site";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { ProductCard } from "@/components/product/ProductCard";
import { Icon } from "@/components/ui/Icon";
import { SHOW_PRICES } from "@/lib/shop";
import { formatEur } from "@/components/ui/ui";
import s from "./impresora.module.css";

export async function generateMetadata({ params }: PageProps<"/impresora/[slug]">): Promise<Metadata> {
  const printer = await getPrinter((await params).slug);
  if (!printer) return { title: "Impresora no encontrada" };
  const name = `${printer.brand} ${printer.model}`;
  return pageMeta({
    title: `Cartuchos para ${name}`,
    description: `Cartuchos y tóner originales y compatibles para la ${name} para recoger en Fuengirola y Marbella.`,
    path: `/impresora/${printer.slug}`,
  });
}

export default async function ImpresoraPage({ params }: PageProps<"/impresora/[slug]">) {
  const printer = await getPrinter((await params).slug);
  if (!printer) notFound();
  const name = `${printer.brand} ${printer.model}`;
  const products = await listProducts({ printerIds: [printer.id], sort: SHOW_PRICES ? "precio-asc" : "relevancia" });
  const isLaser = products.length > 0 && products.every((p) => p.kind === "toner");
  const originals = products.filter((p) => p.type === "original");
  const compatibles = products.filter((p) => p.type !== "original");
  const cheapest = (list: typeof products) => (list.length ? Math.min(...list.map((p) => p.price)) : null);
  const minO = cheapest(originals);
  const minC = cheapest(compatibles);

  return (
    <main id="contenido" className={`wrap ${s.page}`}>
      <Breadcrumbs
        items={[
          { name: "Inicio", path: "/" },
          { name: "Tinta y tóner", path: "/tinta-y-toner" },
          { name, path: `/impresora/${printer.slug}` },
        ]}
      />
      <header className={s.head}>
        <div className={s.icon} aria-hidden="true">
          <Icon name="printer" size={36} />
        </div>
        <div>
          <h1>
            <span className={s.for}>{isLaser ? "Tóner para" : "Cartuchos para"}</span> {name}
          </h1>
          <p className={s.lead}>
            {products.length
              ? `${products.length} ${products.length === 1 ? "producto compatible" : "productos compatibles"}${SHOW_PRICES ? ", de menor a mayor precio" : ""}.`
              : "Ahora mismo no tenemos consumibles de esta impresora en la web."}{" "}
            <Link href="/buscar">¿No es tu impresora?</Link>
          </p>
        </div>
      </header>

      {SHOW_PRICES && minO != null && minC != null && (
        <aside className={s.compare} aria-label="Original o compatible">
          <div>
            <h2>Original</h2>
            <p>
              Desde <b>{formatEur(minO)}</b>. Fabricado por {printer.brand}.
            </p>
          </div>
          <div>
            <h2>Compatible</h2>
            <p>
              Desde <b>{formatEur(minC)}</b>. Una alternativa más barata al original. Si dudas entre uno y otro,
              pregúntanos.
            </p>
          </div>
        </aside>
      )}

      {[
        { id: "compatibles", title: "Compatibles", list: compatibles },
        { id: "originales", title: "Originales", list: originals },
      ]
        .filter((g) => g.list.length)
        .map((g) => (
          <section key={g.id} aria-labelledby={`h-${g.id}`} className={s.block}>
            <h2 id={`h-${g.id}`}>
              {g.title} <span className={s.n}>{g.list.length}</span>
            </h2>
            <ul className={s.grid}>
              {g.list.map((p) => (
                <li key={p.id}>
                  <ProductCard p={p} />
                </li>
              ))}
            </ul>
          </section>
        ))}

      {!products.length && (
        <div className={s.none}>
          <p>
            Pregúntanos: trabajamos con muchas más referencias de las que hay en la web. Fuengirola{" "}
            <a href="tel:+34951254351">951 25 43 51</a> · Marbella <a href="tel:+34951258689">951 25 86 89</a>.
          </p>
        </div>
      )}
    </main>
  );
}

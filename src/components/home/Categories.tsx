import Link from "next/link";
import { ProductArt, type ArtKind, type InkColor } from "../product/ProductArt";
import { formatEur } from "../ui/ui";
import type { ProductView } from "@/lib/catalog";
import s from "./Categories.module.css";

type Cat = { href: string; title: string; kind: ArtKind; ink?: InkColor; match: (p: ProductView) => boolean };

const CATS: Cat[] = [
  { href: "/tinta-y-toner?cat=cartuchos-de-tinta", title: "Cartuchos de tinta", kind: "cartridge", ink: "cyan", match: (p) => p.categorySlug === "cartuchos-de-tinta" },
  { href: "/tinta-y-toner?cat=toner", title: "Tóner", kind: "toner", ink: "black", match: (p) => p.categorySlug === "toner" },
  { href: "/informatica", title: "Informática", kind: "laptop", match: (p) => p.section === "informatica" },
  { href: "/reacondicionados", title: "Reacondicionados", kind: "desktop", match: (p) => p.section === "reacondicionados" },
  { href: "/otros-productos?cat=smartphones", title: "Móviles y tablets", kind: "phone", match: (p) => p.categorySlug === "smartphones" || p.categorySlug === "tablets" },
  { href: "/otros-productos?cat=consolas", title: "Consolas", kind: "console", match: (p) => p.categorySlug === "consolas" },
];

/** Accesos por categoría con datos reales: cuántos productos hay y desde qué precio. */
export function Categories({ products }: { products: ProductView[] }) {
  return (
    <section className="wrap" aria-labelledby="cat-title">
      <h2 id="cat-title" className={s.h}>
        Categorías
      </h2>
      <ul className={s.list}>
        {CATS.map((c) => {
          const items = products.filter(c.match);
          const from = items.length ? Math.min(...items.map((p) => p.price)) : null;
          return (
            <li key={c.href}>
              <Link href={c.href} className={s.row}>
                <span className={s.art} aria-hidden="true">
                  <ProductArt kind={c.kind} ink={c.ink} />
                </span>
                <span className={s.title}>{c.title}</span>
                <span className={s.meta}>
                  {items.length} {items.length === 1 ? "producto" : "productos"}
                  {from != null && <> · desde <b>{formatEur(from)}</b></>}
                </span>
              </Link>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

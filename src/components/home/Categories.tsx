import Link from "next/link";
import { ProductArt, type ArtKind, type InkColor } from "../product/ProductArt";
import { formatEur } from "../ui/ui";
import type { CategoryCount } from "@/lib/catalog";
import { SHOW_PRICES } from "@/lib/shop";
import s from "./Categories.module.css";

type Cat = { href: string; title: string; kind: ArtKind; ink?: InkColor; match: (c: CategoryCount) => boolean };

const CATS: Cat[] = [
  { href: "/tinta-y-toner?cat=cartuchos-de-tinta", title: "Cartuchos de tinta", kind: "cartridge", ink: "cyan", match: (p) => p.slug === "cartuchos-de-tinta" },
  { href: "/tinta-y-toner?cat=toner", title: "Tóner", kind: "toner", ink: "black", match: (p) => p.slug === "toner" },
  { href: "/informatica", title: "Informática", kind: "laptop", match: (p) => p.section === "informatica" },
  { href: "/reacondicionados", title: "Reacondicionados", kind: "desktop", match: (p) => p.section === "reacondicionados" },
  { href: "/otros-productos?cat=smartphones", title: "Móviles y tablets", kind: "phone", match: (p) => p.slug === "smartphones" || p.slug === "tablets" },
  { href: "/otros-productos?cat=consolas", title: "Consolas", kind: "console", match: (p) => p.slug === "consolas" },
];

/** Accesos por categoría con datos reales: cuántos productos hay y desde qué precio. */
export function Categories({ counts }: { counts: CategoryCount[] }) {
  return (
    <section className="wrap" aria-labelledby="cat-title">
      <h2 id="cat-title" className={s.h}>
        Categorías
      </h2>
      <ul className={s.list}>
        {CATS.map((c) => {
          const items = counts.filter(c.match);
          const total = items.reduce((a, b) => a + b.n, 0);
          const from = SHOW_PRICES && total ? Math.min(...items.map((x) => x.minCents)) / 100 : null;
          return (
            <li key={c.href}>
              <Link href={c.href} className={s.row}>
                <span className={s.art} aria-hidden="true">
                  <ProductArt kind={c.kind} ink={c.ink} />
                </span>
                <span className={s.title}>{c.title}</span>
                <span className={s.meta}>
                  {total.toLocaleString("es-ES", { useGrouping: "always" } as Intl.NumberFormatOptions)} {total === 1 ? "producto" : "productos"}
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

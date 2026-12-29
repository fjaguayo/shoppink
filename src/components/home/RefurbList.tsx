import Link from "next/link";
import type { ProductView } from "@/lib/catalog";
import { ProductArt } from "../product/ProductArt";
import { formatEur } from "../ui/ui";
import { SHOW_PRICES } from "@/lib/shop";
import s from "./RefurbList.module.css";

const GRADE_TEXT = { A: "como nuevo", B: "marcas leves", C: "marcas visibles" } as const;

/** Reacondicionados en formato lista: lo que importa al comparar, en una línea. */
export function RefurbList({ items }: { items: ProductView[] }) {
  return (
    <ul className={s.list}>
      {items.map((p) => (
        <li key={p.id}>
          <Link href={`/producto/${p.slug}`} className={s.row}>
            <span className={s.art} aria-hidden="true">
              {p.image ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={p.image} alt="" />
              ) : (
                <ProductArt kind={p.kind} />
              )}
            </span>
            <span className={s.name}>{p.name}</span>
            <span className={s.facts}>
              {p.grade && (
                <span className={`${s.grade} ${s[`g${p.grade}`]}`}>
                  Grado {p.grade} <span>· {GRADE_TEXT[p.grade]}</span>
                </span>
              )}
              {p.batteryHealth != null && <span>Batería {p.batteryHealth} %</span>}
              <span>Garantía {p.warrantyMonths ?? 12} meses</span>
            </span>
            {SHOW_PRICES && p.price > 0 && (
              <span className={s.price}>
                {p.was && <s>{formatEur(p.was)}</s>}
                <b>{formatEur(p.price)}</b>
              </span>
            )}
          </Link>
        </li>
      ))}
    </ul>
  );
}

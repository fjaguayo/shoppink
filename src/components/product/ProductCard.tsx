import Link from "next/link";
import { ProductArt, modelCode, type ArtKind, type InkColor } from "./ProductArt";
import { Badge, ButtonLink, Grade, OnOrder, Price, StockList, type StoreStock } from "../ui/ui";
import { AddToCartButton } from "../cart/CartUi";
import { SHOW_PRICES } from "@/lib/shop";
import s from "./ProductCard.module.css";

export type CardProduct = {
  id: number;
  slug: string;
  ref: string;
  name: string;
  brand: string;
  kind: ArtKind;
  ink?: InkColor;
  type?: "original" | "compatible";
  price: number;
  was?: number | null;
  stock: StoreStock[];
  yieldPages?: number;
  grade?: "A" | "B" | "C";
  refurb?: boolean;
  /** Se puede reservar aunque no haya en tienda */
  onOrder?: boolean;
  spec?: string;
  /** Primera foto subida, si la hay */
  image?: string;
};

export function ProductCard({ p }: { p: CardProduct }) {
  const total = p.stock.reduce((a, b) => a + b.qty, 0);
  const onSale = SHOW_PRICES && !!p.was && p.was > p.price;
  const canReserve = total > 0 || !!p.onOrder;
  const pct = onSale ? Math.round((1 - p.price / p.was!) * 100) : 0;
  return (
    <article className={`${s.card} ${!canReserve ? s.soldOut : ""}`}>
      <div className={s.media}>
        {p.image ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={p.image} alt="" className={s.photo} loading="lazy" decoding="async" />
        ) : (
          <ProductArt kind={p.kind} ink={p.ink} code={p.kind === "cartridge" || p.kind === "toner" ? modelCode(p.name) : undefined} pack={/^(multi)?pack/i.test(p.name)} />
        )}
        <div className={s.badges}>
          {onSale && <Badge tone="offer">−{pct} %</Badge>}
          {p.type && <Badge tone={p.type}>{p.type === "original" ? "Original" : "Compatible"}</Badge>}
          {p.refurb && <Badge tone="refurb">Reacondicionado</Badge>}
        </div>
      </div>

      <div className={s.body}>
        <p className={s.brand}>{p.brand}</p>
        <h3 className={s.title}>
          <Link href={`/producto/${p.slug}`} className={s.link}>
            {p.name}
          </Link>
        </h3>
        <p className={s.ref}>Ref. {p.ref}</p>
        {p.yieldPages && (
          <p className={s.spec}>
            Rinde aprox. <b>{p.yieldPages.toLocaleString("es-ES", { useGrouping: "always" } as Intl.NumberFormatOptions)} páginas</b>
          </p>
        )}
        {p.spec && <p className={s.spec}>{p.spec}</p>}
        {p.grade && <Grade grade={p.grade} />}

        <div className={s.buy}>
          <Price price={p.price} was={p.was} size="sm" />
          {total === 0 && p.onOrder ? <OnOrder /> : <StockList stock={p.stock} compact />}
          {!canReserve ? (
            <ButtonLink href={`/producto/${p.slug}#consultar`} variant="secondary" size="sm" icon="chat" block className={s.cta}>
              Consultar disponibilidad
            </ButtonLink>
          ) : (
            <AddToCartButton
              className={s.cta}
              item={{ id: p.id, slug: p.slug, name: p.name, ref: p.ref, price: p.price, kind: p.kind, ink: p.ink, image: p.image }}
            />
          )}
        </div>
      </div>
    </article>
  );
}

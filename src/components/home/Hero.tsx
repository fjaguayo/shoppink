import Link from "next/link";
import { Icon, type IconName } from "../ui/Icon";
import { ProductArt, type ArtKind, type InkColor } from "../product/ProductArt";
import { ButtonLink, Price } from "../ui/ui";
import { PrinterFinder } from "./PrinterFinder";
import s from "./Hero.module.css";

const BRANDS = ["HP", "Canon", "Epson", "Brother", "Samsung", "Lexmark"];

export type HeroPromo = {
  kicker: string;
  title: string;
  ctaLabel: string;
  ctaHref: string;
  price?: number;
  was?: number | null;
  art?: { kind: ArtKind; ink?: InkColor; code?: string; pack?: boolean };
};

export function Hero({ level = 1, promo }: { level?: 1 | 2; promo?: HeroPromo | null }) {
  const H = level === 1 ? "h1" : "h2";
  return (
    <section className={`wrap ${s.hero}`} aria-label="Destacado">
      {/* Buscador por modelo de impresora: protagonista */}
      <div className={s.finder}>
        <div className={s.finderText}>
          <H className={s.title}>¿Qué impresora tienes?</H>
          <p className={s.lead}>Escribe el modelo y te mostramos los cartuchos que le sirven, listos para reservar y recoger en tienda.</p>

          <PrinterFinder formClass={s.form} />

          <div className={s.brands}>
            <span>O elige la marca:</span>
            <ul>
              {BRANDS.map((b) => (
                <li key={b}>
                  <Link href={`/tinta-y-toner?marca=${b.toLowerCase()}`}>{b}</Link>
                </li>
              ))}
            </ul>
          </div>
        </div>
        <div className={s.finderArt} aria-hidden="true">
          <div className={s.cart} style={{ ["--r" as string]: "-8deg" }}>
            <ProductArt kind="cartridge" ink="cyan" tight />
          </div>
          <div className={s.cart} style={{ ["--r" as string]: "-2deg" }}>
            <ProductArt kind="cartridge" ink="magenta" tight />
          </div>
          <div className={s.cart} style={{ ["--r" as string]: "4deg" }}>
            <ProductArt kind="cartridge" ink="yellow" tight />
          </div>
          <div className={s.cart} style={{ ["--r" as string]: "9deg" }}>
            <ProductArt kind="cartridge" ink="black" tight />
          </div>
        </div>
      </div>

      {/* Oferta destacada (editable desde el panel) */}
      {promo && (
        <aside className={s.promo} aria-labelledby="promo-title">
          <p className={s.promoKicker}>{promo.kicker}</p>
          <h2 id="promo-title" className={s.promoTitle}>
            {promo.title}
          </h2>
          {promo.art && (
            <div className={s.promoArt} aria-hidden="true">
              <ProductArt kind={promo.art.kind} ink={promo.art.ink} code={promo.art.code} pack={promo.art.pack} />
            </div>
          )}
          <div className={s.promoBuy}>
            {promo.price != null && <Price price={promo.price} was={promo.was} size="md" />}
            <ButtonLink href={promo.ctaHref} variant="dark" icon="arrow">
              {promo.ctaLabel}
            </ButtonLink>
          </div>
        </aside>
      )}
    </section>
  );
}

/** Franja fina con lo práctico: cómo se compra aquí. */
const FACTS: { icon: IconName; text: React.ReactNode }[] = [
  { icon: "store", text: <><b>Recogida gratis</b> en Fuengirola o Marbella</> },
  { icon: "card", text: <><b>Pagas al recoger</b>, nada por adelantado</> },
  { icon: "shield", text: <><b>Garantía</b> también en compatibles</> },
  { icon: "phone", text: <><b>¿Dudas?</b> Llama y te decimos qué cartucho es</> },
];

export function TrustBar() {
  return (
    <section className={s.trustWrap} aria-label="Cómo comprar">
      <ul className={`wrap ${s.trust}`}>
        {FACTS.map((f, i) => (
          <li key={i}>
            <Icon name={f.icon} size={18} />
            <span>{f.text}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}

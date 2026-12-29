import Link from "next/link";
import { Suspense } from "react";
import { Hero, TrustBar } from "@/components/home/Hero";
import { Categories } from "@/components/home/Categories";
import { ProductCard } from "@/components/product/ProductCard";
import { Stores } from "@/components/stores/Stores";
import { RefurbList } from "@/components/home/RefurbList";
import { modelCode } from "@/components/product/ProductArt";
import { JsonLd } from "@/components/seo/JsonLd";
import { Icon } from "@/components/ui/Icon";
import { ButtonLink, formatEur } from "@/components/ui/ui";
import {
  getActiveBanner,
  getCopierPlans,
  getStores,
  categoryCounts,
  listFeatured,
  listRefurbForHome,
} from "@/lib/catalog";
import { SHOW_PRICES } from "@/lib/shop";
import { localBusinessLd, pageMeta } from "@/lib/site";
import s from "./home.module.css";

export const metadata = pageMeta({ path: "/" });

export default async function Home() {
  const [banner, featured, counts, refurb, stores, plans] = await Promise.all([
    getActiveBanner(),
    listFeatured(8),
    categoryCounts(),
    listRefurbForHome(5),
    getStores(),
    getCopierPlans(),
  ]);
  const promo = banner && {
    kicker: banner.kicker,
    title: banner.title,
    ctaLabel: banner.ctaLabel,
    ctaHref: banner.ctaHref,
    price: banner.product?.price,
    was: banner.product?.was,
    art: banner.product
      ? {
          kind: banner.product.kind,
          ink: banner.product.ink,
          code:
            banner.product.kind === "cartridge" ||
            banner.product.kind === "toner"
              ? modelCode(banner.product.name)
              : undefined,
          pack: /^(multi)?pack/i.test(banner.product.name),
        }
      : undefined,
  };
  const fromPlan = plans.length
    ? Math.min(...plans.map((p) => p.monthlyCents)) / 100
    : null;

  return (
    <main id="contenido">
      <JsonLd data={localBusinessLd(stores)} />
      <Hero promo={promo} />
      <TrustBar />
      {/* Cada <Suspense> es un trozo de hidratación aparte: el móvil no se queda bloqueado de una vez */}
      <div className={s.sections}>
        <Suspense>
          <Categories counts={counts} />
        </Suspense>

        <Suspense>
          <section className="wrap" aria-labelledby="destacados-title">
            <div className={s.head}>
              <h2 id="destacados-title">{SHOW_PRICES ? "Destacados y ofertas" : "Destacados"}</h2>
              <Link href={SHOW_PRICES ? "/ofertas" : "/tinta-y-toner"} className={s.more}>
                {SHOW_PRICES ? "Ver todas las ofertas" : "Ver tinta y tóner"} <Icon name="arrow" size={16} />
              </Link>
            </div>
            <ul
              className={s.rail}
              tabIndex={0}
              aria-label="Productos destacados, desplázate en horizontal para ver más"
            >
              {featured.map((p) => (
                <li key={p.id}>
                  <ProductCard p={p} />
                </li>
              ))}
            </ul>
          </section>
        </Suspense>

        <section className="wrap" aria-labelledby="copias-title">
          <div className={s.band}>
            <div className={s.bandText}>
              <h2 id="copias-title">
                Alquiler de fotocopiadoras con mantenimiento y tóner incluidos
              </h2>
              <p>
                Una cuota al mes que incluye el equipo, el tóner, el
                mantenimiento y la asistencia técnica.
                {fromPlan != null && (
                  <>
                    {" "}
                    Planes desde <b>{formatEur(fromPlan)} al mes</b> + IVA.
                  </>
                )}
              </p>
            </div>
            <ButtonLink
              href="/alquiler-fotocopiadoras"
              variant="primary"
              icon="arrow"
              size="lg"
            >
              Ver planes
            </ButtonLink>
          </div>
        </section>

        <Suspense>
          {refurb.length > 0 && (
            <section className="wrap" aria-labelledby="reacond-title">
              <div className={s.head}>
                <div>
                  <h2 id="reacond-title">Reacondicionados</h2>
                  <p className={s.sub}>
                    {SHOW_PRICES ? "Los más baratos ahora mismo." : "Equipos revisados y con garantía."}
                  </p>
                </div>
                <Link href="/reacondicionados" className={s.more}>
                  Ver todos <Icon name="arrow" size={16} />
                </Link>
              </div>
              <RefurbList items={refurb} />
            </section>
          )}
        </Suspense>

        <Suspense>
          <section className="wrap" aria-labelledby="tiendas-title">
            <div className={s.head}>
              <div>
                <h2 id="tiendas-title">Nuestras tiendas</h2>
              </div>
              <Link href="/contacto" className={s.more}>
                Contacto <Icon name="arrow" size={16} />
              </Link>
            </div>
            <Stores stores={stores} headingLevel={3} />
          </section>
        </Suspense>
      </div>
    </main>
  );
}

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
  listFeatured,
  listProducts,
} from "@/lib/catalog";
import { localBusinessLd, pageMeta } from "@/lib/site";
import s from "./home.module.css";

export const metadata = pageMeta({ path: "/" });

export default async function Home() {
  const [banner, featured, all, stores, plans] = await Promise.all([
    getActiveBanner(),
    listFeatured(8),
    listProducts(),
    getStores(),
    getCopierPlans(),
  ]);
  const refurb = all
    .filter((p) => p.section === "reacondicionados" && p.totalStock > 0)
    .sort((a, b) => a.price - b.price)
    .slice(0, 5);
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
          <Categories products={all} />
        </Suspense>

        <Suspense>
          <section className="wrap" aria-labelledby="destacados-title">
            <div className={s.head}>
              <h2 id="destacados-title">Destacados y ofertas</h2>
              <Link href="/ofertas" className={s.more}>
                Ver todas las ofertas <Icon name="arrow" size={16} />
              </Link>
            </div>
            <ul
              className={s.rail}
              tabIndex={0}
              aria-label="Destacados y ofertas, desplázate en horizontal para ver más"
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
                    Los más baratos con stock ahora mismo.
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

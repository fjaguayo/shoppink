import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getProduct, getStores, listProducts } from "@/lib/catalog";
import { pageMeta, SITE, telHref } from "@/lib/site";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { JsonLd } from "@/components/seo/JsonLd";
import { Badge, Grade, Price, ButtonLink } from "@/components/ui/ui";
import { Icon } from "@/components/ui/Icon";
import { ProductCard } from "@/components/product/ProductCard";
import { BuyBox, Gallery, InquiryForm } from "@/components/product/ProductClient";
import s from "@/components/product/ProductPage.module.css";

const SECTION_NAMES = {
  "tinta-y-toner": "Tinta y tóner",
  informatica: "Informática",
  "otros-productos": "Otros productos",
  reacondicionados: "Reacondicionados",
} as const;

export async function generateMetadata({ params }: PageProps<"/producto/[slug]">): Promise<Metadata> {
  const p = await getProduct((await params).slug);
  if (!p || p.hidden) return { title: "Producto no encontrado" };
  const price = p.price.toLocaleString("es-ES", { style: "currency", currency: "EUR" });
  const stock = p.totalStock > 0 ? "Disponible para recoger en Fuengirola y Marbella." : "Consulta disponibilidad.";
  return pageMeta({
    title: p.name,
    description: `${p.name} (ref. ${p.ref}) por ${price} IVA incluido. ${stock}`,
    path: `/producto/${p.slug}`,
    image: p.images[0]?.url,
  });
}

function stockText(qty: number) {
  if (qty <= 0) return "Sin stock ahora";
  if (qty === 1) return "Última unidad";
  if (qty <= 2) return `Últimas ${qty} unidades`;
  return qty >= 10 ? "Disponible" : `${qty} unidades`;
}

export default async function ProductPage({ params }: PageProps<"/producto/[slug]">) {
  const p = await getProduct((await params).slug);
  if (!p || p.hidden) notFound();
  const [stores, related] = await Promise.all([getStores(), listProducts({ category: p.categorySlug }, 9)]);
  const others = related.filter((r) => r.id !== p.id).slice(0, 4);
  const sectionPath = `/${p.section}`;
  const isRefurb = p.section === "reacondicionados";
  const maxStock = Math.max(0, ...p.stock.map((x) => x.qty));
  const onSale = !!p.was;

  const specs: [string, string][] = [
    ["Referencia", p.ref],
    ...(p.brand ? ([["Marca", p.brand]] as [string, string][]) : []),
    ...(p.type ? ([["Tipo", p.type === "original" ? "Original" : "Compatible"]] as [string, string][]) : []),
    ...(p.yieldPages ? ([["Rendimiento", `${p.yieldPages.toLocaleString("es-ES", { useGrouping: "always" } as Intl.NumberFormatOptions)} páginas aprox. (norma ISO)`]] as [string, string][]) : []),
    ...(p.specs ?? []),
    ["Garantía", `${p.warrantyMonths ?? (isRefurb ? 12 : 36)} meses`],
  ];

  const ld = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: p.name,
    sku: p.ref,
    mpn: p.ref,
    description: p.description ?? undefined,
    image: p.images.length ? p.images.map((i) => `${SITE.url}${i.url}`) : undefined,
    brand: p.brand ? { "@type": "Brand", name: p.brand } : undefined,
    category: p.categoryName,
    offers: {
      "@type": "Offer",
      url: `${SITE.url}/producto/${p.slug}`,
      priceCurrency: "EUR",
      price: p.price.toFixed(2),
      availability: p.totalStock > 0 ? "https://schema.org/InStoreOnly" : "https://schema.org/OutOfStock",
      itemCondition: isRefurb ? "https://schema.org/RefurbishedCondition" : "https://schema.org/NewCondition",
      seller: { "@type": "Organization", name: SITE.name },
      availableAtOrFrom: stores.map((st) => ({ "@id": `${SITE.url}/contacto#${st.slug}` })),
    },
  };

  return (
    <main id="contenido" className={`wrap ${s.page}`}>
      <JsonLd data={ld} />
      <Breadcrumbs
        items={[
          { name: "Inicio", path: "/" },
          { name: SECTION_NAMES[p.section], path: sectionPath },
          { name: p.categoryName, path: `${sectionPath}?cat=${p.categorySlug}` },
          { name: p.name, path: `/producto/${p.slug}` },
        ]}
      />

      <div className={s.top}>
        <div className={s.media}>
          <div className={s.badges}>
            {onSale && <Badge tone="offer">Oferta −{Math.round((1 - p.price / p.was!) * 100)} %</Badge>}
            {p.type && <Badge tone={p.type}>{p.type === "original" ? "Original" : "Compatible"}</Badge>}
            {isRefurb && <Badge tone="refurb">Reacondicionado</Badge>}
          </div>
          <Gallery images={p.images} name={p.name} kind={p.kind} ink={p.ink} />
        </div>

        <div className={s.info}>
          <p className={s.brand}>{p.brand}</p>
          <h1 className={s.title}>{p.name}</h1>
          <p className={s.ref}>Ref. {p.ref}</p>

          {p.yieldPages && (
            <p className={s.yield}>
              <Icon name="drop" size={18} /> Rinde aprox. <b>{p.yieldPages.toLocaleString("es-ES", { useGrouping: "always" } as Intl.NumberFormatOptions)} páginas</b>
            </p>
          )}
          {isRefurb && (
            <div className={s.refurb}>
              {p.grade && <Grade grade={p.grade} />}
              <ul>
                {p.batteryHealth != null && (
                  <li>
                    <span>Batería</span>
                    <b>{p.batteryHealth} % de su capacidad original</b>
                  </li>
                )}
                <li>
                  <span>Garantía</span>
                  <b>{p.warrantyMonths ?? 12} meses</b>
                </li>
                {p.conditionNotes && (
                  <li>
                    <span>Estado</span>
                    <b>{p.conditionNotes}</b>
                  </li>
                )}
              </ul>
            </div>
          )}

          <div className={s.priceBox}>
            <Price price={p.price} was={p.was} size="lg" />
          </div>

          <section className={s.stores} aria-labelledby="h-stock">
            <h2 id="h-stock">Disponibilidad en tienda</h2>
            <ul>
              {p.stock.map((st) => {
                const store = stores.find((x) => x.id === st.storeId);
                const tone = st.qty <= 0 ? s.out : st.qty <= 2 ? s.low : s.ok;
                return (
                  <li key={st.storeId} className={tone}>
                    <span className={s.dot} aria-hidden="true" style={{ "--lvl": st.qty <= 0 ? 0 : Math.max(0.2, Math.min(st.qty, 10) / 10) } as React.CSSProperties}>
                      <span />
                    </span>
                    <div>
                      <p>
                        <b>{st.store}</b> · <span className={s.stockText}>{stockText(st.qty)}</span>
                      </p>
                      {store && (
                        <p className={s.storeMeta}>
                          {store.hours.split("\n")[0]} ·{" "}
                          <a href={`tel:${telHref(store.phone)}`} aria-label={`Llamar a la tienda de ${store.name}, ${store.phone}`}>
                            {store.phone}
                          </a>
                        </p>
                      )}
                    </div>
                  </li>
                );
              })}
            </ul>
          </section>

          {p.totalStock > 0 ? (
            <BuyBox
              maxStock={maxStock}
              item={{ id: p.id, slug: p.slug, name: p.name, ref: p.ref, price: p.price, kind: p.kind, ink: p.ink, image: p.image }}
            />
          ) : (
            <div className={s.soldOut}>
              <p>
                <b>Agotado en las dos tiendas.</b> Déjanos tus datos y te avisamos en cuanto llegue, o llámanos para buscarte una alternativa.
              </p>
              <ButtonLink href="#consultar" variant="secondary" icon="chat" block>
                Avisarme cuando llegue
              </ButtonLink>
            </div>
          )}

          <ul className={s.trust}>
            <li>
              <Icon name="store" size={20} /> Recogida gratis en tienda. Te avisamos cuando esté preparado.
            </li>
            <li>
              <Icon name="card" size={20} /> Pagas al recogerlo, en el mostrador.
            </li>
            <li>
              <Icon name="shield" size={20} /> Garantía de {p.warrantyMonths ?? (isRefurb ? 12 : 36)} meses
              {p.type === "compatible" ? ": si un compatible falla, te lo cambiamos." : "."}
            </li>
          </ul>
        </div>
      </div>

      <div className={s.details}>
        <div className={s.detailsMain}>
          {p.description && (
            <section aria-labelledby="h-desc">
              <h2 id="h-desc">Descripción</h2>
              <p className={s.desc}>{p.description}</p>
            </section>
          )}
          <section aria-labelledby="h-specs">
            <h2 id="h-specs">Características</h2>
            <dl className={s.specs}>
              {specs.map(([k, v]) => (
                <div key={k}>
                  <dt>{k}</dt>
                  <dd>{v}</dd>
                </div>
              ))}
            </dl>
          </section>
        </div>

        {p.printers.length > 0 && (
          <section aria-labelledby="h-compat" className={s.compat}>
            <h2 id="h-compat">Impresoras compatibles</h2>
            <p className={s.compatHint}>Comprueba que tu modelo aparece en la lista. Si no lo ves, pregúntanos.</p>
            <ul>
              {p.printers.map((pr) => (
                <li key={pr.id}>
                  <Link href={`/impresora/${pr.slug}`}>
                    {pr.brand} {pr.model}
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        )}
      </div>

      <section id="consultar" aria-labelledby="h-consulta" className={s.ask}>
        <div>
          <h2 id="h-consulta">{p.totalStock > 0 ? "¿Tienes dudas sobre este producto?" : "Te avisamos cuando llegue"}</h2>
          <p>
            Te contesta alguien de la tienda, en horario de apertura. También puedes llamar a Fuengirola (
            <a href="tel:+34951254351">951 25 43 51</a>) o Marbella (<a href="tel:+34951258689">951 25 86 89</a>).
          </p>
        </div>
        <InquiryForm productId={p.id} productName={p.name} inStock={p.totalStock > 0} stores={stores.map((st) => ({ slug: st.slug, name: st.name }))} />
      </section>

      {others.length > 0 && (
        <section aria-labelledby="h-rel" className={s.related}>
          <h2 id="h-rel">También en {p.categoryName.toLowerCase()}</h2>
          <ul>
            {others.map((r) => (
              <li key={r.id}>
                <ProductCard p={r} />
              </li>
            ))}
          </ul>
        </section>
      )}
    </main>
  );
}

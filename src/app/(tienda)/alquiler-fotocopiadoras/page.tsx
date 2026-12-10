import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { Notice } from "@/components/ui/ui";
import { CopierForm } from "@/components/content/Forms";
import { JsonLd } from "@/components/seo/JsonLd";
import { getCopierPlans, getStores } from "@/lib/catalog";
import { pageMeta, SITE } from "@/lib/site";
import s from "@/components/content/Content.module.css";

export const metadata = pageMeta({
  title: "Alquiler de fotocopiadoras",
  description: "Alquiler de fotocopiadoras e impresoras multifunción para oficinas en Fuengirola, Marbella y la Costa del Sol, con tóner y mantenimiento incluidos.",
  path: "/alquiler-fotocopiadoras",
});

const eur = (cents: number) => (cents / 100).toLocaleString("es-ES", { style: "currency", currency: "EUR" });
const perCopy = (mils: number) => (mils / 1000).toLocaleString("es-ES", { style: "currency", currency: "EUR", minimumFractionDigits: 3 });

export default async function AlquilerPage() {
  const [plans, stores] = await Promise.all([getCopierPlans(), getStores()]);
  return (
    <main id="contenido" className={`wrap ${s.page}`}>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "Service",
          name: "Alquiler de fotocopiadoras",
          provider: { "@type": "Organization", name: SITE.name, url: SITE.url },
          areaServed: "Costa del Sol, Málaga",
        }}
      />
      <Breadcrumbs items={[{ name: "Inicio", path: "/" }, { name: "Alquiler de fotocopiadoras", path: "/alquiler-fotocopiadoras" }]} />
      <header className={s.hero}>
        <h1>Alquiler de fotocopiadoras</h1>
        <p className={s.lead}>
          Para oficinas, despachos y comunidades de la zona. Pagas una cuota al mes y nosotros ponemos el equipo, el tóner y
          el mantenimiento.
        </p>
      </header>

      <section className={s.section} aria-labelledby="h-planes">
        <h2 id="h-planes">Planes</h2>
        <Notice tone="info">Planes y precios de ejemplo. IVA no incluido. Preparamos cada presupuesto según el uso real.</Notice>
        <div className={s.tableWrap} tabIndex={0} role="region" aria-label="Comparativa de planes">
          <table className={s.compare}>
            <thead>
              <tr>
                <td />
                {plans.map((p) => (
                  <th key={p.id} scope="col" className={p.highlighted ? s.hot : undefined}>
                    {p.name}
                    {p.highlighted && <span className={s.hotTag}>El más pedido</span>}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              <tr>
                <th scope="row">Cuota al mes</th>
                {plans.map((p) => (
                  <td key={p.id} className={`${s.big} ${p.highlighted ? s.hot : ""}`}>
                    {eur(p.monthlyCents)} <span>+ IVA</span>
                  </td>
                ))}
              </tr>
              <tr>
                <th scope="row">Copias incluidas</th>
                {plans.map((p) => (
                  <td key={p.id} className={p.highlighted ? s.hot : undefined}>
                    {p.includedPages.toLocaleString("es-ES", { useGrouping: "always" } as Intl.NumberFormatOptions)} al mes
                  </td>
                ))}
              </tr>
              <tr>
                <th scope="row">Copia extra en blanco y negro</th>
                {plans.map((p) => (
                  <td key={p.id} className={p.highlighted ? s.hot : undefined}>
                    {perCopy(p.extraPageMils)}
                  </td>
                ))}
              </tr>
              <tr>
                <th scope="row">Copia extra en color</th>
                {plans.map((p) => (
                  <td key={p.id} className={p.highlighted ? s.hot : undefined}>
                    {p.colorExtraPageMils != null ? perCopy(p.colorExtraPageMils) : "No imprime en color"}
                  </td>
                ))}
              </tr>
              <tr>
                <th scope="row">Incluye</th>
                {plans.map((p) => (
                  <td key={p.id} className={p.highlighted ? s.hot : undefined}>
                    <ul className={s.feat}>
                      {p.features
                        .filter((f) => !/copias/.test(f))
                        .map((f) => (
                          <li key={f}>{f}</li>
                        ))}
                    </ul>
                  </td>
                ))}
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      <section className={s.section} aria-labelledby="h-como">
        <h2 id="h-como">Cómo funciona</h2>
        <ol className={s.howto}>
          <li>Nos dices cuántas copias hacéis al mes, si necesitáis color o escáner y cuántos puestos sois.</li>
          <li>Te pasamos por escrito el equipo que proponemos, la cuota y el precio de la copia extra.</li>
          <li>Lo instalamos en vuestra oficina.</li>
          <li>A partir de ahí, el tóner y las revisiones corren de nuestra cuenta. Si falla, nos llamas.</li>
        </ol>
      </section>

      <section className={`${s.split}`} aria-labelledby="h-pedir">
        <div className={s.prose}>
          <h2 id="h-pedir">Pide tu presupuesto</h2>
          <p>Rellena el formulario y te llamamos. Es sin compromiso.</p>
          <p>
            Si lo prefieres, llama a Fuengirola (<a href="tel:+34951254351">951 25 43 51</a>) o Marbella (
            <a href="tel:+34951258689">951 25 86 89</a>).
          </p>
        </div>
        <div className={s.formCard}>
          <CopierForm stores={stores.map((x) => ({ slug: x.slug, name: x.name }))} plans={plans.map((p) => p.name)} />
        </div>
      </section>
    </main>
  );
}

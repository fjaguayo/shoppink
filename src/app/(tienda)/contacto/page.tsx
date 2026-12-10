import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { Stores } from "@/components/stores/Stores";
import { ContactForm } from "@/components/content/Forms";
import { JsonLd } from "@/components/seo/JsonLd";
import { getStores } from "@/lib/catalog";
import { localBusinessLd, pageMeta } from "@/lib/site";
import s from "@/components/content/Content.module.css";

export const metadata = pageMeta({
  title: "Contacto y tiendas",
  description: "Direcciones, horarios y teléfonos de nuestras tiendas en Fuengirola (951 25 43 51) y Marbella (951 25 86 89).",
  path: "/contacto",
});

export default async function ContactoPage() {
  const stores = await getStores();
  return (
    <main id="contenido" className={`wrap ${s.page}`}>
      <JsonLd data={localBusinessLd(stores)} />
      <Breadcrumbs items={[{ name: "Inicio", path: "/" }, { name: "Contacto", path: "/contacto" }]} />
      <header className={s.hero}>
        <h1>Contacto y tiendas</h1>
        <p className={s.lead}>Para dudas rápidas, lo mejor es llamar a la tienda. Para presupuestos o consultas largas, usa el formulario.</p>
      </header>

      <section id="tiendas" className={s.section} aria-labelledby="h-tiendas">
        <h2 id="h-tiendas" className="sr-only">
          Tiendas
        </h2>
        <Stores stores={stores} headingLevel={3} />
      </section>

      <section className={s.split} aria-labelledby="h-escribe">
        <div className={s.prose}>
          <h2 id="h-escribe">Escríbenos</h2>
          <p>Para dudas sobre productos, compatibilidades o presupuestos. Te contestamos en horario de tienda.</p>
          <p>
            Si es urgente, mejor llama: Fuengirola <a href="tel:+34951254351">951 25 43 51</a> · Marbella{" "}
            <a href="tel:+34951258689">951 25 86 89</a>.
          </p>
        </div>
        <div className={s.formCard}>
          <ContactForm stores={stores.map((x) => ({ slug: x.slug, name: x.name }))} />
        </div>
      </section>
    </main>
  );
}

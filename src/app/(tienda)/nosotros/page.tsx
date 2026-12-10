import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { Icon } from "@/components/ui/Icon";
import { ButtonLink } from "@/components/ui/ui";
import { pageMeta } from "@/lib/site";
import s from "@/components/content/Content.module.css";

export const metadata = pageMeta({
  title: "Nosotros",
  description: "Más de 15 años en consumibles de impresión e informática, con tiendas en Fuengirola y Marbella y trato cercano.",
  path: "/nosotros",
});

const PILLARS = [
  {
    title: "Experiencia",
    text: "Más de 15 años en el sector. Sabemos qué compatibles dan buen resultado en cada impresora.",
  },
  {
    title: "Variedad",
    text: "Tinta y tóner de HP, Canon, Epson, Brother, Samsung y Lexmark, además de informática, móviles y reacondicionados.",
  },
  {
    title: "Personalización",
    text: "Te preguntamos cuánto imprimes y te recomendamos lo que te sale más a cuenta, aunque sea lo más barato.",
  },
  {
    title: "Compromiso",
    text: "Si algo que te hemos vendido falla, vuelve a la tienda y lo resolvemos.",
  },
];

export default function NosotrosPage() {
  return (
    <main id="contenido" className={`wrap ${s.page}`}>
      <Breadcrumbs items={[{ name: "Inicio", path: "/" }, { name: "Nosotros", path: "/nosotros" }]} />
      <header className={s.hero}>
        <h1>Sobre la tienda</h1>
        <p className={s.lead}>
          Más de 15 años vendiendo tinta, tóner e informática. Hoy tenemos dos tiendas: una en Fuengirola y otra en
          Marbella.
        </p>
      </header>

      <section className={`${s.section} ${s.split}`} aria-labelledby="h-historia">
        <div className={s.prose}>
          <h2 id="h-historia">Nuestra historia</h2>
          <p>
            <span className={s.pending}>[Texto pendiente: año de apertura, cómo empezó la tienda y quién está detrás.]</span>
          </p>
          <p>
            Empezamos vendiendo cartuchos y tóner, y con los años hemos ido sumando lo que nos pedían los clientes:
            ordenadores, portátiles, móviles, equipos reacondicionados y alquiler de fotocopiadoras para oficinas.
          </p>
          <p>Si no sabes qué cartucho lleva tu impresora, trae el viejo o apunta el modelo y te decimos cuál te sirve.</p>
        </div>
        <ul className={s.photos} aria-label="Fotos de las tiendas">
          {["Fachada de la tienda de Fuengirola", "Interior de la tienda de Marbella"].map((alt) => (
            <li key={alt} className={s.photo}>
              <div>
                <Icon name="store" size={32} />
                <p>
                  Foto pendiente:
                  <br />
                  <b>{alt}</b>
                </p>
              </div>
            </li>
          ))}
        </ul>
      </section>

      <section className={s.section} aria-labelledby="h-pilares">
        <h2 id="h-pilares">Cómo trabajamos</h2>
        <dl className={s.values}>
          {PILLARS.map((p) => (
            <div key={p.title}>
              <dt>{p.title}</dt>
              <dd>{p.text}</dd>
            </div>
          ))}
        </dl>
      </section>

      <section className={s.section} aria-label="Visítanos">
        <div className={s.prose}>
          <p>¿Tienes dudas con tu impresora o tu ordenador? Pásate por cualquiera de las dos tiendas o llámanos.</p>
        </div>
        <div>
          <ButtonLink href="/contacto" icon="pin">
            Ver tiendas y horarios
          </ButtonLink>
        </div>
      </section>
    </main>
  );
}

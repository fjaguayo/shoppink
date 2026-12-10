import type { Metadata } from "next";
import { LogoMark } from "@/components/brand/Logo";
import { Badge, Button, Field, Grade, Input, Notice, Price, Select, StockList, Textarea } from "@/components/ui/ui";
import { Icon, type IconName } from "@/components/ui/Icon";
import { ProductCard } from "@/components/product/ProductCard";
import { connection } from "next/server";
import { listProducts } from "@/lib/catalog";
import s from "./sistema.module.css";

export const metadata: Metadata = {
  title: "Sistema de diseño",
  robots: { index: false, follow: false },
};

const COLORS = [
  { group: "Marca", items: [
    { name: "Magenta de marca", v: "--brand", hex: "#D1006B", use: "Botón principal, ofertas" },
    { name: "Magenta oscuro", v: "--brand-hover", hex: "#A80056", use: "Hover, textos de marca" },
    { name: "Fondo de marca", v: "--brand-tint", hex: "#FDE8F2", use: "Banner de oferta" },
    { name: "Pegatina de precio", v: "--promo", hex: "#FFE600", use: "Precio rebajado" },
  ]},
  { group: "Neutros", items: [
    { name: "Tinta", v: "--ink", hex: "#15171C", use: "Texto, barra de secciones" },
    { name: "Texto secundario", v: "--ink-2", hex: "#4B5160", use: "Descripciones" },
    { name: "Gris de apoyo", v: "--surface", hex: "#F3F4F6", use: "Bloques y fichas" },
    { name: "Línea", v: "--line", hex: "#E2E4E8", use: "Bordes de tarjeta" },
  ]},
  { group: "Estado", items: [
    { name: "Información", v: "--info", hex: "#0069A8", use: "Enlaces, foco" },
    { name: "Disponible", v: "--ok", hex: "#12803B", use: "Stock, grado A" },
    { name: "Últimas unidades", v: "--warn", hex: "#9A5200", use: "Stock bajo" },
    { name: "Error", v: "--err", hex: "#C4121D", use: "Errores de formulario" },
  ]},
];

const ICONS: IconName[] = [
  "search", "bag", "store", "pin", "phone", "clock", "truck", "shield",
  "card", "chat", "printer", "laptop", "refresh", "whatsapp", "check", "alert",
];

export default async function SistemaPage() {
  await connection();
  const all = await listProducts();
  const refs = ["C-HP305XL-BK", "C13T03U34010", "C-TN2420", "RC-T480-8-256"];
  const cards = refs.map((r) => all.find((p) => p.ref === r)).filter((p) => p !== undefined);
  return (
    <>
      <main id="contenido" className={`wrap ${s.page}`}>
        <section className={s.intro}>
          <p className="eyebrow">Fase 1 · Sistema de diseño</p>
          <h1>Sistema de diseño de ShoppInk</h1>
          <p className={s.lede}>
            Fondo blanco, precios grandes y botones claros, como una tienda de electrónica. La identidad sale del logo:
            magenta como color de marca y de acción, y la franja de cuatro tintas como firma en cabecera y pie.
          </p>
        </section>

        <section className={s.block} aria-labelledby="h-color">
          <h2 id="h-color">Color</h2>
          {COLORS.map((g) => (
            <div key={g.group} className={s.colorGroup}>
              <h3 className={s.h3}>{g.group}</h3>
              <div className={s.swatches}>
                {g.items.map((c) => (
                  <figure key={c.v} className={s.swatch}>
                    <span className={s.chip} style={{ background: `var(${c.v})` }} />
                    <figcaption>
                      <b>{c.name}</b>
                      <span className={s.hex}>{c.hex}</span>
                      <span>{c.use}</span>
                    </figcaption>
                  </figure>
                ))}
              </div>
            </div>
          ))}
          <div className={s.brandRow}>
            <LogoMark size={48} animate={false} />
            <div className={`cmyk-bar ${s.bar}`} />
            <p className={s.note}>Las cuatro tintas del logo solo aparecen en la marca y en la franja: nunca como fondo de texto.</p>
          </div>
        </section>

        <section className={s.block} aria-labelledby="h-type">
          <h2 id="h-type">Tipografía: Figtree</h2>
          <p className={s.note}>Una sola familia, legible y comercial. Pesos 900 para precios, 800 para títulos y 400-700 para texto.</p>
          <div className={s.typeScale}>
            <p style={{ fontSize: "var(--t-3xl)", fontWeight: 800 }}>Titular de página</p>
            <p style={{ fontSize: "var(--t-2xl)", fontWeight: 800 }}>Título de sección</p>
            <p style={{ fontSize: "var(--t-xl)", fontWeight: 800 }}>Título de bloque</p>
            <p style={{ fontSize: "var(--t-lg)" }}>Entradilla: texto que introduce una sección, algo más grande.</p>
            <p>Texto corrido a 16 px. Te ayudamos a encontrar el cartucho exacto para tu impresora.</p>
            <p style={{ fontSize: "var(--t-sm)", color: "var(--ink-2)" }}>Texto pequeño para referencias y notas.</p>
          </div>
        </section>

        <section className={s.block} aria-labelledby="h-ctrl">
          <h2 id="h-ctrl">Botones, distintivos y precio</h2>
          <div className={s.row}>
            <Button icon="bag">Reservar para recoger</Button>
            <Button variant="secondary" icon="phone">Llamar a la tienda</Button>
            <Button variant="dark">Ver ofertas</Button>
            <Button variant="whatsapp" icon="whatsapp">WhatsApp</Button>
            <Button variant="ghost">Ver compatibles</Button>
            <Button disabled>Agotado</Button>
          </div>
          <div className={s.row}>
            <Badge tone="offer">−21 %</Badge>
            <Badge tone="original">Original</Badge>
            <Badge tone="compatible">Compatible</Badge>
            <Badge tone="new">Novedad</Badge>
            <Badge tone="refurb">Reacondicionado</Badge>
            <Badge tone="out">Agotado</Badge>
          </div>
          <div className={s.row}>
            <Grade grade="A" />
            <Grade grade="B" />
            <Grade grade="C" />
          </div>
          <div className={s.priceRow}>
            <Price price={14.9} was={18.9} size="lg" />
            <Price price={1299} size="md" />
            <Price price={6.9} size="sm" />
            <StockList
              stock={[
                { store: "Fuengirola", qty: 12 },
                { store: "Marbella", qty: 2 },
              ]}
            />
            <StockList
              stock={[
                { store: "Fuengirola", qty: 1 },
                { store: "Marbella", qty: 0 },
              ]}
            />
          </div>
          <ul className={s.icons} aria-label="Iconos">
            {ICONS.map((n) => (
              <li key={n}>
                <Icon name={n} size={24} />
                <span>{n}</span>
              </li>
            ))}
          </ul>
        </section>

        <section className={s.block} aria-labelledby="h-card">
          <h2 id="h-card">Tarjeta de producto</h2>
          <p className={s.note}>Precio, ahorro y disponibilidad en cada tienda antes que nada. En móvil, la tarjeta pasa a fila.</p>
          <div className={s.cards}>
            {cards.map((p) => (
              <ProductCard key={p.slug} p={p} />
            ))}
          </div>
        </section>

        <section className={s.block} aria-labelledby="h-form">
          <h2 id="h-form">Formularios y avisos</h2>
          <div className={s.formGrid}>
            <form className={s.form} aria-label="Ejemplo de formulario de reserva">
              <Field id="f-name" label="Nombre">
                <Input id="f-name" autoComplete="name" defaultValue="Carmen Ruiz" />
              </Field>
              <Field id="f-phone" label="Teléfono" error="Falta una cifra: un móvil tiene 9 números.">
                <Input id="f-phone" type="tel" autoComplete="tel" defaultValue="61234567" aria-invalid="true" aria-describedby="f-phone-error" />
              </Field>
              <Field id="f-store" label="Tienda de recogida">
                <Select id="f-store" defaultValue="fuengirola">
                  <option value="fuengirola">Fuengirola · Calle Salvador Cortés</option>
                  <option value="marbella">Marbella · Av. General López Domínguez</option>
                </Select>
              </Field>
              <Field id="f-msg" label="Comentario" optional hint="Por ejemplo, cuándo pasarás a recogerlo.">
                <Textarea id="f-msg" aria-describedby="f-msg-hint" />
              </Field>
              <Button type="button" size="lg" icon="bag">Enviar reserva</Button>
            </form>
            <div className={s.notices}>
              <Notice tone="ok" title="Reserva recibida">Te avisamos por teléfono o WhatsApp cuando esté preparada.</Notice>
              <Notice tone="warn" title="Aviso de la tienda">Marbella cierra por vacaciones del 24 al 26.</Notice>
              <Notice tone="info">Las tardes en Fuengirola son solo con cita: llama al 951 25 43 51.</Notice>
              <Notice tone="err" title="No se ha podido enviar">Revisa el teléfono y vuelve a intentarlo. Lo que has escrito sigue aquí.</Notice>
            </div>
          </div>
        </section>
      </main>
    </>
  );
}

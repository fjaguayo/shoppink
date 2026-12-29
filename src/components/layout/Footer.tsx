import Link from "next/link";
import { Logo } from "../brand/Logo";
import { CookieSettingsLink } from "./CookieBanner";
import { NAV } from "./Header";
import { telHref } from "@/lib/site";
import type { Store } from "@/db/schema";
import s from "./Footer.module.css";

export function Footer({ stores }: { stores: Store[] }) {
  return (
    <footer className={s.footer}>
      <div className="cmyk-bar" aria-hidden="true" />
      <div className={`wrap ${s.grid}`}>
        <div className={s.brand}>
          <Logo onDark animate={false} />
          <p>Consumibles de impresión e informática con más de 15 años de experiencia y trato cercano.</p>
        </div>
        <div>
          <h2 className={s.h}>Tienda</h2>
          <ul>
            {NAV.slice(0, 5).map((n) => (
              <li key={n.href}>
                <Link href={n.href}>{n.label}</Link>
              </li>
            ))}
          </ul>
        </div>
        {stores.map((st) => (
          <div key={st.slug}>
            <h2 className={s.h}>{st.name}</h2>
            <address>
              {st.address}
              <br />
              {st.postalCode} {st.city} ({st.province})
              <br />
              <a href={`tel:${telHref(st.phone)}`}>{st.phone}</a>
            </address>
            <p className={s.hours}>{st.hours.split("\n")[0]}</p>
          </div>
        ))}
      </div>
      <div className={`wrap ${s.legal}`}>
        <ul>
          <li>
            <Link href="/aviso-legal">Aviso legal</Link>
          </li>
          <li>
            <Link href="/privacidad">Privacidad</Link>
          </li>
          <li>
            <Link href="/cookies">Cookies</Link>
          </li>
          <li>
            <CookieSettingsLink />
          </li>
          <li>
            <Link href="/recogida-pago-y-garantia">Recogida, pago y garantía</Link>
          </li>
        </ul>
        <p>Los precios se confirman al preparar la reserva</p>
      </div>
    </footer>
  );
}

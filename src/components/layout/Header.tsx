import Link from "next/link";
import { Logo } from "../brand/Logo";
import { Icon } from "../ui/Icon";
import { CartLink } from "../cart/CartUi";
import s from "./Header.module.css";

export const NAV = [
  { href: "/tinta-y-toner", label: "Tinta y tóner" },
  { href: "/informatica", label: "Informática" },
  { href: "/otros-productos", label: "Otros productos" },
  { href: "/reacondicionados", label: "Reacondicionados" },
  { href: "/alquiler-fotocopiadoras", label: "Alquiler de fotocopiadoras" },
  { href: "/nosotros", label: "Nosotros" },
  { href: "/contacto", label: "Contacto" },
];

export function Header({ notices = [] }: { notices?: { store: string; text: string }[] }) {
  return (
    <header className={s.header} style={{ viewTransitionName: "site-header" }}>
      {notices.length > 0 && (
        <div className={s.notice} role="note">
          <div className="wrap">
            {notices.map((n) => (
              <p key={n.store}>
                <Icon name="info" size={16} />
                <b>{n.store}:</b> {n.text}
              </p>
            ))}
          </div>
        </div>
      )}
      <div className={s.utility}>
        <div className={`wrap ${s.utilityInner}`}>
          <p className={s.utilityLead}>
            <Icon name="store" size={16} />
            Recogida gratis en tienda
          </p>
          <ul className={s.phones}>
            <li>
              <a href="tel:+34951254351">
                <Icon name="phone" size={15} />
                Fuengirola <b>951 25 43 51</b>
              </a>
            </li>
            <li>
              <a href="tel:+34951258689">
                <Icon name="phone" size={15} />
                Marbella <b>951 25 86 89</b>
              </a>
            </li>
          </ul>
        </div>
      </div>

      <div className={`wrap ${s.main}`}>
        <Logo />
        <form className={s.search} action="/buscar" role="search" aria-label="Buscar en la tienda">
          <label htmlFor="q-header" className="sr-only">
            Buscar productos o modelo de impresora
          </label>
          <input
            id="q-header"
            name="q"
            type="search"
            placeholder="Busca producto o impresora"
            autoComplete="off"
            enterKeyHint="search"
          />
          <button type="submit" aria-label="Buscar">
            <Icon name="search" size={20} />
          </button>
        </form>
        <nav className={s.actions} aria-label="Accesos rápidos">
          <Link href="/contacto#tiendas" className={s.action}>
            <Icon name="pin" size={22} />
            <span>Tiendas</span>
          </Link>
          <CartLink className={s.action} bagClass={s.bag} countClass={s.count} />
        </nav>
      </div>

      <nav className={s.nav} aria-label="Secciones">
        <ul className={`wrap ${s.navList}`}>
          {NAV.map((n) => (
            <li key={n.href}>
              <Link href={n.href}>{n.label}</Link>
            </li>
          ))}
        </ul>
      </nav>
      <div className="cmyk-bar" aria-hidden="true" />
    </header>
  );
}

"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { Logo } from "@/components/brand/Logo";
import { Icon, type IconName } from "@/components/ui/Icon";
import { logout } from "@/lib/admin/session-actions";
import s from "./admin.module.css";

const LINKS: { href: string; label: string; icon: IconName }[] = [
  { href: "/admin", label: "Resumen", icon: "store" },
  { href: "/admin/solicitudes", label: "Reservas y solicitudes", icon: "chat" },
  { href: "/admin/productos", label: "Productos", icon: "bag" },
  { href: "/admin/categorias", label: "Categorías y marcas", icon: "menu" },
  { href: "/admin/portada", label: "Banner de portada", icon: "drop" },
  { href: "/admin/tiendas", label: "Tiendas y horarios", icon: "clock" },
  { href: "/admin/importar", label: "Importar y exportar", icon: "refresh" },
];

export function AdminNav({ name, pending }: { name: string; pending: number }) {
  const path = usePathname();
  const [open, setOpen] = useState(false);
  const active = (href: string) => (href === "/admin" ? path === "/admin" : path.startsWith(href));
  return (
    <header className={s.side}>
      <div className={s.sideTop}>
        <Logo href="/admin" animate={false} />
        <button type="button" className={s.menuBtn} aria-expanded={open} aria-controls="admin-menu" onClick={() => setOpen((v) => !v)}>
          <Icon name={open ? "close" : "menu"} size={20} />
          <span>Menú</span>
        </button>
      </div>
      <nav id="admin-menu" aria-label="Panel" className={`${s.nav} ${open ? s.navOpen : ""}`}>
        <ul>
          {LINKS.map((l) => (
            <li key={l.href}>
              <Link href={l.href} aria-current={active(l.href) ? "page" : undefined} onClick={() => setOpen(false)}>
                <Icon name={l.icon} size={18} />
                <span>{l.label}</span>
                {l.href === "/admin/solicitudes" && pending > 0 && (
                  <span className={s.count}>
                    {pending}
                    <span className="sr-only"> nuevas</span>
                  </span>
                )}
              </Link>
            </li>
          ))}
        </ul>
        <div className={s.sideFoot}>
          <a href="/" target="_blank" rel="noreferrer">
            <Icon name="arrow" size={16} /> Ver la web
          </a>
          <form action={logout}>
            <button type="submit">Salir ({name})</button>
          </form>
        </div>
      </nav>
    </header>
  );
}

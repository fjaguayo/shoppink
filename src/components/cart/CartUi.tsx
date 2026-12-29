"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";
import { useCart, type CartItem } from "./CartProvider";
import { Icon } from "../ui/Icon";
import { Button, formatEur } from "../ui/ui";
import { SHOW_PRICES } from "@/lib/shop";
import s from "./CartUi.module.css";

/** Acceso a la reserva en la cabecera, con el número de unidades. */
export function CartLink({ className, bagClass, countClass }: { className: string; bagClass: string; countClass: string }) {
  const { count } = useCart();
  return (
    <Link href="/reserva" className={className}>
      <span className={bagClass}>
        <Icon name="bag" size={22} />
        {count > 0 && (
          <span key={count} className={`${countClass} ${s.bump}`} aria-hidden="true">
            {count}
          </span>
        )}
      </span>
      <span>
        Reserva
        <span className="sr-only">{count === 1 ? ", 1 producto" : `, ${count} productos`}</span>
      </span>
    </Link>
  );
}

/** Botón "Reservar": añade a la cesta de reserva. */
export function AddToCartButton({
  item,
  qty = 1,
  size = "sm",
  block = true,
  className,
  label = "Reservar",
}: {
  item: Omit<CartItem, "qty">;
  qty?: number;
  size?: "sm" | "md" | "lg";
  block?: boolean;
  className?: string;
  label?: string;
}) {
  const { add } = useCart();
  return (
    <Button
      icon="bag"
      size={size}
      block={block}
      className={className}
      onClick={(e) => {
        add(item, qty);
        inkDrop(e.currentTarget, item.ink);
      }}
    >
      {label}
      <span className="sr-only">: {item.name}</span>
    </Button>
  );
}

const INK_HEX: Record<string, string> = {
  cyan: "#00a0dc",
  magenta: "#e4007c",
  yellow: "#f5c400",
  black: "#15171c",
  tricolor: "#e4007c",
};

/**
 * Gota de tinta del color del producto: cae sobre el botón y se expande.
 * Solo transform y opacity (60 fps); no bloquea nada y se borra sola.
 */
function inkDrop(btn: HTMLElement, ink?: string) {
  if (typeof window === "undefined" || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const r = btn.getBoundingClientRect();
  const color = (ink && INK_HEX[ink]) || "#d1006b";
  const host = document.createElement("div");
  host.className = s.inkHost;
  host.style.left = `${r.left + r.width / 2}px`;
  host.style.top = `${r.top}px`;
  host.style.setProperty("--ink", color);
  host.innerHTML = `<svg class="${s.drop}" viewBox="0 0 20 28" aria-hidden="true"><path d="M10 0C10 0 20 12.5 20 18a10 10 0 0 1-20 0C0 12.5 10 0 10 0Z"/></svg><span class="${s.splash}"></span>`;
  document.body.appendChild(host);
  const drop = host.firstElementChild as SVGElement;
  const splash = host.lastElementChild as HTMLElement;
  const fall = drop.animate(
    [
      { transform: "translate(-50%, -150%) scale(0.6, 0.8)", opacity: 0 },
      { transform: "translate(-50%, -110%) scale(0.85, 1.1)", opacity: 1, offset: 0.25 },
      { transform: "translate(-50%, -20%) scale(0.95, 1.15)", opacity: 1, offset: 0.8 },
      { transform: "translate(-50%, 0%) scale(1.5, 0.4)", opacity: 0 },
    ],
    { duration: 420, easing: "cubic-bezier(0.5, 0, 0.75, 0)" },
  );
  fall.onfinish = () => {
    const sp = splash.animate(
      [
        { transform: "translate(-50%, -50%) scale(0.2)", opacity: 0.55 },
        { transform: "translate(-50%, -50%) scale(1)", opacity: 0 },
      ],
      { duration: 480, easing: "cubic-bezier(0.22, 1, 0.36, 1)" },
    );
    sp.onfinish = () => host.remove();
  };
}

/** Aviso al añadir: no bloquea, se puede cerrar y desaparece solo. */
export function CartToast() {
  const { lastAdded, dismissLast, count, total } = useCart();
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  useEffect(() => {
    if (!lastAdded) return;
    clearTimeout(timer.current);
    timer.current = setTimeout(dismissLast, 6000);
    return () => clearTimeout(timer.current);
  }, [lastAdded, dismissLast]);

  return (
    <div className={s.region} role="status" aria-live="polite">
      {lastAdded && (
        <div className={s.toast}>
          <Icon name="check" size={22} className={s.ok} />
          <div className={s.text}>
            <p className={s.title}>Añadido a tu reserva</p>
            <p className={s.name}>{lastAdded.name}</p>
            <p className={s.sum}>
              {count} {count === 1 ? "producto" : "productos"}
              {SHOW_PRICES && <> · {formatEur(total)}</>}
            </p>
          </div>
          <div className={s.actions}>
            <Link href="/reserva" className={s.go} onClick={dismissLast}>
              Ver reserva
            </Link>
            <button type="button" className={s.close} onClick={dismissLast} aria-label="Cerrar aviso">
              <Icon name="close" size={18} />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

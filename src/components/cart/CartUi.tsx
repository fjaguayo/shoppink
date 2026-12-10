"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";
import { useCart, type CartItem } from "./CartProvider";
import { Icon } from "../ui/Icon";
import { Button, formatEur } from "../ui/ui";
import s from "./CartUi.module.css";

/** Acceso a la reserva en la cabecera, con el número de unidades. */
export function CartLink({ className, bagClass, countClass }: { className: string; bagClass: string; countClass: string }) {
  const { count } = useCart();
  return (
    <Link href="/reserva" className={className}>
      <span className={bagClass}>
        <Icon name="bag" size={22} />
        {count > 0 && (
          <span className={countClass} aria-hidden="true">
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
    <Button icon="bag" size={size} block={block} className={className} onClick={() => add(item, qty)}>
      {label}
      <span className="sr-only">: {item.name}</span>
    </Button>
  );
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
              {count} {count === 1 ? "producto" : "productos"} · {formatEur(total)}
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

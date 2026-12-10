"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState, useSyncExternalStore } from "react";
import type { ArtKind, InkColor } from "../product/ProductArt";

/*
  Cesta de reserva. Vive en el navegador (localStorage): no hay pago online,
  al final se envía como solicitud de reserva para recoger en tienda.
*/
export type CartItem = {
  id: number;
  slug: string;
  name: string;
  ref: string;
  price: number;
  qty: number;
  kind: ArtKind;
  ink?: InkColor;
  image?: string;
};

type Cart = {
  items: CartItem[];
  count: number;
  total: number;
  add: (item: Omit<CartItem, "qty">, qty?: number) => void;
  setQty: (id: number, qty: number) => void;
  remove: (id: number) => void;
  clear: () => void;
  /** Último producto añadido, para el aviso de confirmación */
  lastAdded: CartItem | null;
  dismissLast: () => void;
};

const KEY = "shoppink-reserva-v1";
const MAX_QTY = 20;
const CartContext = createContext<Cart | null>(null);

const subscribe = () => () => {};
const useHydrated = () =>
  useSyncExternalStore(
    subscribe,
    () => true,
    () => false,
  );

function read(): CartItem[] {
  try {
    const raw = localStorage.getItem(KEY);
    return raw ? (JSON.parse(raw) as CartItem[]) : [];
  } catch {
    return [];
  }
}

export function CartProvider({ children }: { children: React.ReactNode }) {
  const hydrated = useHydrated();
  const [items, setItems] = useState<CartItem[] | null>(null);
  const [lastAdded, setLastAdded] = useState<CartItem | null>(null);

  // Carga diferida: el estado inicial del servidor es siempre una cesta vacía
  const current = useMemo(() => items ?? (hydrated ? read() : []), [items, hydrated]);

  useEffect(() => {
    if (items) localStorage.setItem(KEY, JSON.stringify(items));
  }, [items]);

  // Sincroniza entre pestañas
  useEffect(() => {
    const onStorage = (e: StorageEvent) => {
      if (e.key === KEY) setItems(read());
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  const add = useCallback(
    (item: Omit<CartItem, "qty">, qty = 1) => {
      const base = items ?? read();
      const existing = base.find((i) => i.id === item.id);
      const next = existing
        ? base.map((i) => (i.id === item.id ? { ...i, ...item, qty: Math.min(MAX_QTY, i.qty + qty) } : i))
        : [...base, { ...item, qty }];
      setItems(next);
      setLastAdded({ ...item, qty });
    },
    [items],
  );
  const setQty = useCallback(
    (id: number, qty: number) =>
      setItems((items ?? read()).map((i) => (i.id === id ? { ...i, qty: Math.max(1, Math.min(MAX_QTY, qty)) } : i))),
    [items],
  );
  const remove = useCallback((id: number) => setItems((items ?? read()).filter((i) => i.id !== id)), [items]);
  const clear = useCallback(() => setItems([]), []);

  const value = useMemo<Cart>(
    () => ({
      items: current,
      count: current.reduce((a, b) => a + b.qty, 0),
      total: current.reduce((a, b) => a + b.qty * b.price, 0),
      add,
      setQty,
      remove,
      clear,
      lastAdded,
      dismissLast: () => setLastAdded(null),
    }),
    [current, add, setQty, remove, clear, lastAdded],
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart fuera de CartProvider");
  return ctx;
}

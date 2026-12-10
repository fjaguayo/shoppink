"use client";

import { useRouter } from "next/navigation";
import { useEffect, useId, useRef, useState } from "react";
import { Icon } from "../ui/Icon";
import s from "./PrinterFinder.module.css";

type Suggestion = { id: number; model: string; slug: string; brand: string; products: number };

/**
 * Buscador por modelo de impresora con sugerencias (patrón combobox de ARIA).
 * Sin JavaScript sigue funcionando: envía el formulario a /buscar.
 */
export function PrinterFinder({ formClass }: { formClass: string }) {
  const router = useRouter();
  const id = useId();
  const listId = `${id}-lista`;
  const [q, setQ] = useState("");
  const [items, setItems] = useState<Suggestion[]>([]);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);
  const [loading, setLoading] = useState(false);
  const wrap = useRef<HTMLDivElement>(null);

  // Pide sugerencias con una pequeña espera para no lanzar una petición por tecla
  useEffect(() => {
    const term = q.trim();
    if (term.length < 2) return;
    const ctrl = new AbortController();
    const t = setTimeout(async () => {
      setLoading(true);
      try {
        const r = await fetch(`/api/impresoras?q=${encodeURIComponent(term)}`, { signal: ctrl.signal });
        const data = (await r.json()) as { printers: Suggestion[] };
        setItems(data.printers);
        setActive(-1);
        setOpen(true);
      } catch {
        /* petición cancelada o sin conexión: el formulario sigue funcionando */
      } finally {
        setLoading(false);
      }
    }, 150);
    return () => {
      clearTimeout(t);
      ctrl.abort();
    };
  }, [q]);

  // Cierra al hacer clic fuera
  useEffect(() => {
    const onDown = (e: PointerEvent) => {
      if (!wrap.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("pointerdown", onDown);
    return () => document.removeEventListener("pointerdown", onDown);
  }, []);

  const go = (p: Suggestion) => {
    setOpen(false);
    router.push(`/impresora/${p.slug}`);
  };

  const showList = open && q.trim().length >= 2;

  return (
    <div className={s.wrap} ref={wrap}>
      <form
        className={formClass}
        action="/buscar"
        role="search"
        aria-label="Buscar por impresora"
        onSubmit={(e) => {
          if (showList && active >= 0 && items[active]) {
            e.preventDefault();
            go(items[active]);
          }
        }}
      >
        <label htmlFor={`${id}-input`} className="sr-only">
          Modelo de impresora
        </label>
        <input
          id={`${id}-input`}
          name="impresora"
          placeholder="Ej.: HP DeskJet 2720e"
          autoComplete="off"
          enterKeyHint="search"
          spellCheck={false}
          role="combobox"
          aria-expanded={showList}
          aria-controls={listId}
          aria-autocomplete="list"
          aria-activedescendant={showList && active >= 0 ? `${listId}-${active}` : undefined}
          value={q}
          onChange={(e) => {
            setQ(e.target.value);
            if (e.target.value.trim().length < 2) setItems([]);
          }}
          onFocus={() => items.length && setOpen(true)}
          onKeyDown={(e) => {
            if (!showList) return;
            if (e.key === "ArrowDown") {
              e.preventDefault();
              setActive((a) => Math.min(items.length - 1, a + 1));
            } else if (e.key === "ArrowUp") {
              e.preventDefault();
              setActive((a) => Math.max(-1, a - 1));
            } else if (e.key === "Escape") {
              setOpen(false);
            }
          }}
        />
        <button type="submit">
          <Icon name="search" size={20} />
          <span>Buscar</span>
        </button>
      </form>

      <div className={s.panel} hidden={!showList}>
        <ul id={listId} role="listbox" aria-label="Impresoras encontradas" className={s.list}>
          {items.map((p, i) => (
            <li
              key={p.id}
              id={`${listId}-${i}`}
              role="option"
              aria-selected={i === active}
              className={s.option}
              onPointerDown={(e) => e.preventDefault()}
              onClick={() => go(p)}
              onPointerEnter={() => setActive(i)}
            >
              <Icon name="printer" size={20} className={s.icon} />
              <span className={s.name}>
                <span className={s.brand}>{p.brand}</span> {p.model}
              </span>
              <span className={s.count}>
                {p.products} {p.products === 1 ? "consumible" : "consumibles"}
              </span>
            </li>
          ))}
        </ul>
        {!loading && items.length === 0 && (
          <p className={s.empty}>
            No encontramos «{q.trim()}». Pulsa <b>Buscar</b> para ver resultados parecidos o llámanos y te lo miramos.
          </p>
        )}
      </div>
      <p className="sr-only" aria-live="polite">
        {showList && !loading ? `${items.length} impresoras encontradas` : ""}
      </p>
    </div>
  );
}

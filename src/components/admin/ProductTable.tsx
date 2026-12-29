"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import type { AdminProduct } from "@/lib/admin/queries";
import { quickUpdate, duplicateProduct, deleteProduct } from "@/lib/admin/actions";
import { SECTION_LABEL } from "@/lib/admin/labels";
import { SHOW_PRICES } from "@/lib/shop";
import { ProductArt, type ArtKind, type InkColor } from "@/components/product/ProductArt";
import { Icon } from "@/components/ui/Icon";
import { toast } from "./AdminToast";
import { ConfirmDialog } from "./ConfirmDialog";
import a from "./admin.module.css";
import s from "./table.module.css";

type Row = AdminProduct;
type Store = { id: number; name: string };

const VIEWS = [
  ["", "Todos"],
  ["sin-stock", "Falta en alguna tienda"],
  ["agotados", "Agotados"],
  ["ofertas", "En oferta"],
  ["destacados", "Destacados"],
  ["ocultos", "Ocultos"],
] as const;

const euros = (c: number | null) => (c == null ? "" : (c / 100).toFixed(2).replace(".", ","));
const INK_MAP: Record<string, InkColor> = { black: "black", cyan: "cyan", magenta: "magenta", yellow: "yellow", tricolor: "tricolor", "photo-black": "black", multipack: "tricolor" };

type Filter = { q: string; cat: string; view: string };

export function ProductTable({
  rows,
  stores,
  categories,
  filter,
  total,
  page,
  pages,
}: {
  rows: Row[];
  stores: Store[];
  categories: { id: number; name: string; section: string }[];
  filter: Filter;
  total: number;
  page: number;
  pages: number;
}) {
  const router = useRouter();
  const [q, setQ] = useState(filter.q);
  const [confirm, setConfirm] = useState<Row | null>(null);
  const [busy, start] = useTransition();

  // El filtrado lo hace el servidor: con miles de productos no cabe todo en el navegador
  const href = (f: Partial<Filter> & { page?: number }) => {
    const n = { ...filter, ...f };
    const p = new URLSearchParams();
    if (n.q) p.set("q", n.q);
    if (n.cat) p.set("cat", n.cat);
    if (n.view) p.set("ver", n.view);
    if (n.page && n.page > 1) p.set("pagina", String(n.page));
    return p.size ? `/admin/productos?${p}` : "/admin/productos";
  };
  const go = (f: Partial<Filter>) => start(() => router.push(href({ q: q.trim(), ...f })));

  const sections = Object.entries(SECTION_LABEL);

  return (
    <>
      <form
        className={s.filters}
        role="search"
        aria-label="Filtrar productos"
        onSubmit={(e) => {
          e.preventDefault();
          go({});
        }}
      >
        <label className={s.search}>
          <span className="sr-only">Buscar por nombre, referencia o marca</span>
          <Icon name="search" size={18} />
          <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Buscar por nombre, referencia o marca" enterKeyHint="search" />
          <button type="submit" className={s.go}>
            Buscar
          </button>
        </label>
        <label className={s.sel}>
          <span className="sr-only">Categoría</span>
          <select value={filter.cat} onChange={(e) => go({ cat: e.target.value })}>
            <option value="">Todas las categorías</option>
            {sections.map(([sec, label]) => (
              <optgroup key={sec} label={label}>
                <option value={sec}>Todo {label.toLowerCase()}</option>
                {categories
                  .filter((c) => c.section === sec)
                  .map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
              </optgroup>
            ))}
          </select>
        </label>
        <div className={s.views} role="group" aria-label="Mostrar">
          {VIEWS.filter(([v]) => SHOW_PRICES || v !== "ofertas").map(([v, label]) => (
            <button key={v} type="button" aria-pressed={filter.view === v} onClick={() => go({ view: v })}>
              {label}
            </button>
          ))}
        </div>
      </form>

      <p className={s.count} aria-live="polite">
        {busy ? "Buscando…" : `${total.toLocaleString("es-ES")} ${total === 1 ? "producto" : "productos"}${pages > 1 ? ` · página ${page} de ${pages}` : ""}`}
      </p>

      <div className={a.tableWrap} tabIndex={0} role="region" aria-label="Tabla de productos">
        <table className={`${a.table} ${s.table}`}>
          <thead>
            <tr>
              <th scope="col">Producto</th>
              {SHOW_PRICES && (
                <>
                  <th scope="col" className={a.num}>
                    Precio
                  </th>
                  <th scope="col" className={a.num}>
                    Oferta
                  </th>
                </>
              )}
              {stores.map((st) => (
                <th key={st.id} scope="col" className={a.num}>
                  Stock
                  <br />
                  {st.name}
                </th>
              ))}
              <th scope="col">Visible</th>
              <th scope="col">Destacado</th>
              <th scope="col">
                <span className="sr-only">Acciones</span>
              </th>
            </tr>
          </thead>
          <tbody>
            {rows.map((p) => (
              <tr key={p.id} className={p.hidden ? a.isHidden : undefined}>
                <th scope="row" className={s.prod}>
                  <span className={`${s.thumb} ${a.thumb}`} aria-hidden="true">
                    {p.image ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={p.image} alt="" />
                    ) : (
                      <ProductArt kind={p.artKind as ArtKind} ink={p.inkColor ? INK_MAP[p.inkColor] : undefined} />
                    )}
                  </span>
                  <span>
                    <Link href={`/admin/productos/${p.id}`}>{p.name}</Link>
                    <span className={s.meta}>
                      {p.ref} · {p.category}
                      {p.onOrder && " · por encargo"}
                      {p.hidden && <b> · Oculto</b>}
                    </span>
                  </span>
                </th>
                {SHOW_PRICES && (
                  <>
                    <td className={a.num}>
                      <Cell id={p.id} field="price" value={euros(p.priceCents)} label={`Precio de ${p.name}`} suffix="€" />
                    </td>
                    <td className={a.num}>
                      <Cell id={p.id} field="sale" value={euros(p.salePriceCents)} label={`Precio de oferta de ${p.name}`} suffix="€" placeholder="—" />
                    </td>
                  </>
                )}
                {stores.map((st) => {
                  const qty = p.stock.find((x) => x.storeId === st.id)?.qty ?? 0;
                  return (
                    <td key={st.id} className={a.num}>
                      <Cell id={p.id} field={`stock:${st.id}`} value={String(qty)} label={`Stock de ${p.name} en ${st.name}`} small zero={qty === 0} numeric />
                    </td>
                  );
                })}
                <td>
                  <Toggle id={p.id} field="hidden" on={!p.hidden} label={`Visible en la web: ${p.name}`} invert />
                </td>
                <td>
                  <Toggle id={p.id} field="featured" on={p.featured} label={`Destacado en portada: ${p.name}`} />
                </td>
                <td>
                  <div className={s.rowActions}>
                    <Link href={`/admin/productos/${p.id}`} className={s.iconBtn} title="Editar ficha">
                      <Icon name="tool" size={16} />
                      <span className="sr-only">Editar ficha de {p.name}</span>
                    </Link>
                    <button
                      type="button"
                      className={s.iconBtn}
                      title="Duplicar"
                      onClick={() => start(async () => void (await duplicateProduct(p.id)))}
                      disabled={busy}
                    >
                      <Icon name="plus" size={16} />
                      <span className="sr-only">Duplicar {p.name}</span>
                    </button>
                    <button type="button" className={`${s.iconBtn} ${s.del}`} title="Borrar" onClick={() => setConfirm(p)}>
                      <Icon name="close" size={16} />
                      <span className="sr-only">Borrar {p.name}</span>
                    </button>
                  </div>
                </td>
              </tr>
            ))}
            {rows.length === 0 && (
              <tr>
                <td colSpan={(SHOW_PRICES ? 6 : 4) + stores.length} className={a.empty}>
                  No hay productos con estos filtros.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {pages > 1 && (
        <nav className={s.pager} aria-label="Páginas">
          {page > 1 && <Link href={href({ page: page - 1 })}>Anterior</Link>}
          <span>
            Página {page} de {pages}
          </span>
          {page < pages && <Link href={href({ page: page + 1 })}>Siguiente</Link>}
        </nav>
      )}

      <ConfirmDialog
        open={!!confirm}
        title="¿Borrar este producto?"
        confirmLabel="Sí, borrar"
        busy={busy}
        onClose={() => setConfirm(null)}
        onConfirm={() =>
          start(async () => {
            const r = await deleteProduct(confirm!.id);
            toast(r.message, r.ok ? "ok" : "err");
            setConfirm(null);
          })
        }
      >
        <p>
          <b>{confirm?.name}</b> desaparecerá de la web y del panel, con sus fotos. No se puede deshacer.
        </p>
        <p>Si solo quieres que no se vea durante un tiempo, cancela y desmarca «Visible».</p>
      </ConfirmDialog>
    </>
  );
}

/** Casilla editable: guarda al salir o al pulsar Enter; Esc deshace. */
function Cell({
  id,
  field,
  value,
  label,
  suffix,
  placeholder,
  small,
  zero,
  numeric,
}: {
  id: number;
  field: string;
  value: string;
  label: string;
  suffix?: string;
  placeholder?: string;
  small?: boolean;
  zero?: boolean;
  numeric?: boolean;
}) {
  const [v, setV] = useState(value);
  const [saved, setSaved] = useState(value);
  const [state, setState] = useState<"idle" | "saving" | "ok" | "err">("idle");
  const [prev, setPrev] = useState(value);
  if (prev !== value) {
    setPrev(value);
    setV(value);
    setSaved(value);
  }
  async function commit() {
    if (v.trim() === saved.trim()) return;
    setState("saving");
    const r = await quickUpdate(id, field, v);
    if (r.ok) {
      setSaved(v);
      setState("ok");
      setTimeout(() => setState("idle"), 1200);
    } else {
      setState("err");
      toast(r.message, "err");
    }
  }
  return (
    <span className={`${s.cell} ${small ? s.small : ""} ${s[state]} ${zero && v === "0" ? s.zero : ""}`}>
      <input
        value={v}
        aria-label={label}
        inputMode={numeric ? "numeric" : "decimal"}
        placeholder={placeholder}
        onChange={(e) => setV(e.target.value)}
        onBlur={commit}
        onKeyDown={(e) => {
          if (e.key === "Enter") (e.target as HTMLInputElement).blur();
          if (e.key === "Escape") {
            setV(saved);
            setState("idle");
          }
        }}
      />
      {suffix && <span aria-hidden="true">{suffix}</span>}
    </span>
  );
}

function Toggle({ id, field, on, label, invert }: { id: number; field: string; on: boolean; label: string; invert?: boolean }) {
  const [val, setVal] = useState(on);
  const [prev, setPrev] = useState(on);
  if (prev !== on) {
    setPrev(on);
    setVal(on);
  }
  const [pending, start] = useTransition();
  return (
    <button
      type="button"
      role="switch"
      aria-checked={val}
      aria-label={label}
      className={s.switch}
      disabled={pending}
      onClick={() => {
        const next = !val;
        setVal(next);
        start(async () => {
          const r = await quickUpdate(id, field, (invert ? !next : next) ? "1" : "0");
          if (!r.ok) {
            setVal(!next);
            toast(r.message, "err");
          }
        });
      }}
    >
      <span />
    </button>
  );
}

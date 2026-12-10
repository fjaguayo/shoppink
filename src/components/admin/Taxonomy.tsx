"use client";

import { useActionState, useEffect, useState, useTransition } from "react";
import { saveCategory, deleteCategory, saveBrand, deleteBrand, type Result } from "@/lib/admin/actions";
import type { Brand, Category } from "@/db/schema";
import { SECTION_LABEL } from "@/lib/admin/labels";
import { Button } from "@/components/ui/ui";
import { Icon } from "@/components/ui/Icon";
import { toast } from "./AdminToast";
import { ConfirmDialog } from "./ConfirmDialog";
import a from "./admin.module.css";
import x from "./taxonomy.module.css";

function useToast(state: Result | null, after?: () => void) {
  useEffect(() => {
    if (!state) return;
    toast(state.message, state.ok ? "ok" : "err");
    if (state.ok) after?.();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state]);
}

export function CategoryManager({ items }: { items: (Category & { count: number })[] }) {
  const [editing, setEditing] = useState<number | "new" | null>(null);
  const [del, setDel] = useState<(Category & { count: number }) | null>(null);
  const [busy, start] = useTransition();
  return (
    <section className={a.panel} aria-labelledby="cat-h">
      <div className={a.panelHead}>
        <h2 id="cat-h">Categorías</h2>
        <Button size="sm" variant="secondary" icon="plus" onClick={() => setEditing("new")}>
          Nueva categoría
        </Button>
      </div>
      {editing === "new" && <CategoryRow onDone={() => setEditing(null)} />}
      {Object.entries(SECTION_LABEL).map(([sec, label]) => (
        <div key={sec} className={x.group}>
          <h3>{label}</h3>
          <ul className={x.list}>
            {items
              .filter((c) => c.section === sec)
              .map((c) =>
                editing === c.id ? (
                  <li key={c.id}>
                    <CategoryRow item={c} onDone={() => setEditing(null)} />
                  </li>
                ) : (
                  <li key={c.id} className={x.row}>
                    <span>
                      <b>{c.name}</b> <span className={x.count}>{c.count} productos</span>
                    </span>
                    <span className={x.btns}>
                      <button type="button" onClick={() => setEditing(c.id)}>
                        Editar<span className="sr-only"> {c.name}</span>
                      </button>
                      <button type="button" className={x.del} onClick={() => setDel(c)}>
                        Borrar<span className="sr-only"> {c.name}</span>
                      </button>
                    </span>
                  </li>
                ),
              )}
          </ul>
        </div>
      ))}
      <ConfirmDialog
        open={!!del}
        title={del?.count ? "No se puede borrar todavía" : "¿Borrar esta categoría?"}
        confirmLabel={del?.count ? "Entendido" : "Sí, borrar"}
        danger={!del?.count}
        busy={busy}
        onClose={() => setDel(null)}
        onConfirm={() => {
          if (!del || del.count) return setDel(null);
          start(async () => {
            const r = await deleteCategory(del.id);
            toast(r.message, r.ok ? "ok" : "err");
            setDel(null);
          });
        }}
      >
        {del?.count ? (
          <p>
            «{del.name}» tiene {del.count} productos. Cámbialos antes a otra categoría desde su ficha.
          </p>
        ) : (
          <p>«{del?.name}» está vacía. Se borrará y dejará de salir en los filtros.</p>
        )}
      </ConfirmDialog>
    </section>
  );
}

function CategoryRow({ item, onDone }: { item?: Category; onDone: () => void }) {
  const [state, action, pending] = useActionState<Result | null, FormData>(saveCategory, null);
  useToast(state, () => state?.ok && onDone());
  return (
    <form action={action} className={x.edit}>
      {item && <input type="hidden" name="id" value={item.id} />}
      <input type="hidden" name="sortOrder" value={item?.sortOrder ?? 99} />
      <label>
        <span>Nombre</span>
        <input name="name" defaultValue={item?.name} required autoFocus aria-invalid={state?.errors?.name ? true : undefined} />
      </label>
      <label>
        <span>Apartado</span>
        <select name="section" defaultValue={item?.section ?? "tinta-y-toner"}>
          {Object.entries(SECTION_LABEL).map(([k, l]) => (
            <option key={k} value={k}>
              {l}
            </option>
          ))}
        </select>
      </label>
      <span className={x.btns}>
        <Button type="submit" size="sm" disabled={pending}>
          Guardar
        </Button>
        <Button type="button" size="sm" variant="ghost" onClick={onDone}>
          Cancelar
        </Button>
      </span>
    </form>
  );
}

export function BrandManager({ items }: { items: (Brand & { count: number; printers: number })[] }) {
  const [editing, setEditing] = useState<number | "new" | null>(null);
  const [del, setDel] = useState<(Brand & { count: number; printers: number }) | null>(null);
  const [busy, start] = useTransition();
  const used = (b: { count: number; printers: number }) => b.count + b.printers > 0;
  return (
    <section className={a.panel} aria-labelledby="br-h">
      <div className={a.panelHead}>
        <h2 id="br-h">Marcas</h2>
        <Button size="sm" variant="secondary" icon="plus" onClick={() => setEditing("new")}>
          Nueva marca
        </Button>
      </div>
      {editing === "new" && <BrandRow onDone={() => setEditing(null)} />}
      <ul className={x.list}>
        {items.map((b) =>
          editing === b.id ? (
            <li key={b.id}>
              <BrandRow item={b} onDone={() => setEditing(null)} />
            </li>
          ) : (
            <li key={b.id} className={x.row}>
              <span>
                <b>{b.name}</b>{" "}
                {b.isPrinterBrand && (
                  <span className={x.tag}>
                    <Icon name="printer" size={14} /> impresoras
                  </span>
                )}{" "}
                <span className={x.count}>{b.count} productos</span>
              </span>
              <span className={x.btns}>
                <button type="button" onClick={() => setEditing(b.id)}>
                  Editar<span className="sr-only"> {b.name}</span>
                </button>
                <button type="button" className={x.del} onClick={() => setDel(b)}>
                  Borrar<span className="sr-only"> {b.name}</span>
                </button>
              </span>
            </li>
          ),
        )}
      </ul>
      <ConfirmDialog
        open={!!del}
        title={del && used(del) ? "No se puede borrar todavía" : "¿Borrar esta marca?"}
        confirmLabel={del && used(del) ? "Entendido" : "Sí, borrar"}
        danger={!(del && used(del))}
        busy={busy}
        onClose={() => setDel(null)}
        onConfirm={() => {
          if (!del || used(del)) return setDel(null);
          start(async () => {
            const r = await deleteBrand(del.id);
            toast(r.message, r.ok ? "ok" : "err");
            setDel(null);
          });
        }}
      >
        {del && used(del) ? (
          <p>
            «{del.name}» tiene {del.count} productos{del.printers ? ` y ${del.printers} impresoras` : ""}. Hay que cambiarlos de marca antes de borrarla.
          </p>
        ) : (
          <p>«{del?.name}» no se usa en ningún producto. Se borrará.</p>
        )}
      </ConfirmDialog>
    </section>
  );
}

function BrandRow({ item, onDone }: { item?: Brand; onDone: () => void }) {
  const [state, action, pending] = useActionState<Result | null, FormData>(saveBrand, null);
  useToast(state, () => state?.ok && onDone());
  return (
    <form action={action} className={x.edit}>
      {item && <input type="hidden" name="id" value={item.id} />}
      <label>
        <span>Nombre</span>
        <input name="name" defaultValue={item?.name} required autoFocus aria-invalid={state?.errors?.name ? true : undefined} />
      </label>
      <label className={x.inline}>
        <input type="checkbox" name="isPrinterBrand" defaultChecked={item?.isPrinterBrand} />
        <span>Fabrica impresoras</span>
      </label>
      <span className={x.btns}>
        <Button type="submit" size="sm" disabled={pending}>
          Guardar
        </Button>
        <Button type="button" size="sm" variant="ghost" onClick={onDone}>
          Cancelar
        </Button>
      </span>
    </form>
  );
}

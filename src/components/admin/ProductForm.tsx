"use client";

import { useActionState, useEffect, useRef, useState, useTransition } from "react";
import { saveProduct, findPrinters, createPrinter, type Result } from "@/lib/admin/actions";
import type { getAdminProduct } from "@/lib/admin/queries";
import type { Brand, Category } from "@/db/schema";
import { SECTION_LABEL } from "@/lib/admin/labels";
import { SHOW_PRICES } from "@/lib/shop";
import { Button, Field, Input, Select, Textarea } from "@/components/ui/ui";
import { Icon } from "@/components/ui/Icon";
import { ImageManager } from "./ImageManager";
import { toast } from "./AdminToast";
import { noReset } from "./useNoReset";
import f from "./forms.module.css";
import s from "./productForm.module.css";

type P = NonNullable<Awaited<ReturnType<typeof getAdminProduct>>>;
type Printer = { id: number; model: string; brand: string };

const COLORS: [string, string][] = [
  ["", "—"],
  ["black", "Negro"],
  ["photo-black", "Negro foto"],
  ["cyan", "Cian"],
  ["magenta", "Magenta"],
  ["yellow", "Amarillo"],
  ["tricolor", "Tricolor"],
  ["multipack", "Pack de varios colores"],
];
const ART: [string, string][] = [
  ["cartridge", "Cartucho"],
  ["toner", "Tóner"],
  ["laptop", "Portátil"],
  ["desktop", "Ordenador o monitor"],
  ["phone", "Móvil o tablet"],
  ["console", "Consola o mando"],
];

const euros = (c: number | null | undefined) => (c == null ? "" : (c / 100).toFixed(2).replace(".", ","));
const toCents = (v: string) => {
  const n = Number(v.replace(/[€\s]/g, "").replace(",", "."));
  return Number.isFinite(n) && v.trim() ? Math.round(n * 100) : null;
};

export function ProductForm({
  product,
  categories,
  brands,
  stores,
}: {
  product?: Omit<P, "images"> & { images: { id: number; url: string }[] };
  categories: Category[];
  brands: Brand[];
  stores: { id: number; name: string }[];
}) {
  const [state, action, pending] = useActionState<Result | null, FormData>(saveProduct, null);
  const err = state?.errors ?? {};
  const [catId, setCatId] = useState(String(product?.categoryId ?? ""));
  const section = categories.find((c) => String(c.id) === catId)?.section;
  const [price, setPrice] = useState(euros(product?.priceCents));
  const [sale, setSale] = useState(euros(product?.salePriceCents));
  const [printers, setPrinters] = useState<Printer[]>(product?.printers ?? []);
  const formRef = useRef<HTMLFormElement>(null);

  useEffect(() => {
    if (!state) return;
    toast(state.message, state.ok ? "ok" : "err");
    if (!state.ok) {
      const first = formRef.current?.querySelector<HTMLElement>("[aria-invalid='true']");
      first?.focus();
    }
  }, [state]);

  const p = toCents(price);
  const sp = toCents(sale);
  const saving = p && sp && sp < p ? p - sp : null;
  const inv = (k: string) => (err[k] ? { "aria-invalid": true as const, "aria-describedby": `${k}-error` } : {});

  return (
    <form ref={formRef} onSubmit={noReset(action)} className={s.layout} noValidate>
      {product && <input type="hidden" name="id" value={product.id} />}
      {product && <input type="hidden" name="slug" value={product.slug} />}

      <div className={s.main}>
        <fieldset className={f.fieldset}>
          <legend className={f.legend}>Datos básicos</legend>
          <div className={f.form}>
            <Field id="name" label="Nombre" error={err.name} hint="Como lo buscaría un cliente: «Cartucho compatible HP 305XL Negro».">
              <Input id="name" name="name" defaultValue={product?.name} required {...inv("name")} />
            </Field>
            <div className={f.cols}>
              <Field id="ref" label="Referencia" error={err.ref}>
                <Input id="ref" name="ref" defaultValue={product?.ref} required {...inv("ref")} />
              </Field>
              <Field id="brandId" label="Marca" optional>
                <Select id="brandId" name="brandId" defaultValue={product?.brandId ?? ""}>
                  <option value="">Sin marca</option>
                  {brands.map((b) => (
                    <option key={b.id} value={b.id}>
                      {b.name}
                    </option>
                  ))}
                </Select>
              </Field>
            </div>
            <Field id="categoryId" label="Categoría" error={err.categoryId}>
              <Select id="categoryId" name="categoryId" value={catId} onChange={(e) => setCatId(e.target.value)} {...inv("categoryId")}>
                <option value="">Elige una categoría</option>
                {Object.entries(SECTION_LABEL).map(([sec, label]) => (
                  <optgroup key={sec} label={label}>
                    {categories
                      .filter((c) => c.section === sec)
                      .map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.name}
                        </option>
                      ))}
                  </optgroup>
                ))}
              </Select>
            </Field>
            <Field id="description" label="Descripción" optional>
              <Textarea id="description" name="description" rows={4} defaultValue={product?.description ?? ""} />
            </Field>
          </div>
        </fieldset>

        {section === "tinta-y-toner" && (
          <fieldset className={f.fieldset}>
            <legend className={f.legend}>Tinta y tóner</legend>
            <div className={f.form}>
              <div className={`${f.cols} ${f.cols3}`}>
                <Field id="supplyType" label="Tipo">
                  <Select id="supplyType" name="supplyType" defaultValue={product ? (product.supplyType ?? "") : "original"}>
                    <option value="">Sin indicar</option>
                    <option value="original">Original</option>
                    <option value="compatible">Compatible</option>
                  </Select>
                </Field>
                <Field id="inkColor" label="Color">
                  <Select id="inkColor" name="inkColor" defaultValue={product?.inkColor ?? ""}>
                    {COLORS.map(([v, l]) => (
                      <option key={v} value={v}>
                        {l}
                      </option>
                    ))}
                  </Select>
                </Field>
                <Field id="yieldPages" label="Rendimiento (páginas)" optional error={err.yieldPages}>
                  <Input id="yieldPages" name="yieldPages" inputMode="numeric" defaultValue={product?.yieldPages ?? ""} {...inv("yieldPages")} />
                </Field>
              </div>
              <PrinterPicker value={printers} onChange={setPrinters} brands={brands.filter((b) => b.isPrinterBrand)} />
            </div>
          </fieldset>
        )}

        {section === "reacondicionados" && (
          <fieldset className={f.fieldset}>
            <legend className={f.legend}>Reacondicionado</legend>
            <div className={f.form}>
              <div className={f.cols}>
                <Field id="grade" label="Grado" hint="A: como nuevo · B: marcas leves · C: marcas visibles">
                  <Select id="grade" name="grade" defaultValue={product ? (product.grade ?? "") : "A"}>
                    <option value="">Sin indicar</option>
                    <option value="A">A · Como nuevo</option>
                    <option value="B">B · Marcas leves</option>
                    <option value="C">C · Marcas visibles</option>
                  </Select>
                </Field>
                <Field id="batteryHealth" label="Estado de la batería (%)" optional error={err.batteryHealth}>
                  <Input id="batteryHealth" name="batteryHealth" inputMode="numeric" defaultValue={product?.batteryHealth ?? ""} {...inv("batteryHealth")} />
                </Field>
              </div>
              <Field id="conditionNotes" label="Notas sobre el estado" optional hint="Lo que verá el cliente: «Arañazo pequeño en la tapa».">
                <Textarea id="conditionNotes" name="conditionNotes" rows={2} defaultValue={product?.conditionNotes ?? ""} />
              </Field>
            </div>
          </fieldset>
        )}

        <fieldset className={f.fieldset}>
          <legend className={f.legend}>Más detalles</legend>
          <div className={f.form}>
            <div className={f.cols}>
              <Field
                id="warrantyMonths"
                label="Garantía (meses)"
                optional
                error={err.warrantyMonths}
                hint={section === "reacondicionados" ? "Si lo dejas vacío, se muestran 12 meses." : "Si lo dejas vacío, se muestran 36 meses (la garantía legal)."}
              >
                <Input id="warrantyMonths" name="warrantyMonths" inputMode="numeric" defaultValue={product?.warrantyMonths ?? ""} {...inv("warrantyMonths")} />
              </Field>
              <Field id="artKind" label="Dibujo mientras no haya foto">
                <Select id="artKind" name="artKind" defaultValue={product?.artKind ?? (section === "tinta-y-toner" ? "cartridge" : "laptop")}>
                  {ART.map(([v, l]) => (
                    <option key={v} value={v}>
                      {l}
                    </option>
                  ))}
                </Select>
              </Field>
            </div>
            <Field id="specs" label="Características" optional hint="Una por línea, con dos puntos: «Procesador: Intel Core i5».">
              <Textarea id="specs" name="specs" rows={5} defaultValue={(product?.specs ?? []).map(([k, v]) => `${k}: ${v}`).join("\n")} />
            </Field>
          </div>
        </fieldset>

        {product ? (
          <ImageManager productId={product.id} images={product.images} />
        ) : (
          <div className={f.fieldset}>
            <p className={f.legend}>Fotos</p>
            <p className={s.note}>Guarda el producto primero y luego podrás arrastrar sus fotos aquí.</p>
          </div>
        )}
      </div>

      <aside className={s.side}>
        {SHOW_PRICES && <fieldset className={f.fieldset}>
          <legend className={f.legend}>Precio</legend>
          <div className={f.form}>
            <Field id="price" label="Precio con IVA" error={err.price}>
              <div className={s.money}>
                <Input id="price" name="price" inputMode="decimal" value={price} onChange={(e) => setPrice(e.target.value)} {...inv("price")} />
                <span aria-hidden="true">€</span>
              </div>
            </Field>
            <Field id="sale" label="Precio de oferta" optional error={err.sale} hint="Déjalo vacío si no está en oferta.">
              <div className={s.money}>
                <Input id="sale" name="sale" inputMode="decimal" value={sale} onChange={(e) => setSale(e.target.value)} {...inv("sale")} />
                <span aria-hidden="true">€</span>
              </div>
            </Field>
            {saving && p && (
              <p className={s.saving}>
                El cliente verá «Ahorras {euros(saving)} €» (−{Math.round((saving / p) * 100)} %).
              </p>
            )}
          </div>
        </fieldset>}

        <fieldset className={f.fieldset}>
          <legend className={f.legend}>Stock</legend>
          <div className={f.form}>
            {stores.map((st) => (
              <Field key={st.id} id={`stock_${st.id}`} label={st.name} error={err[`stock_${st.id}`]}>
                <Input
                  id={`stock_${st.id}`}
                  name={`stock_${st.id}`}
                  inputMode="numeric"
                  defaultValue={product?.stock.find((x) => x.storeId === st.id)?.qty ?? 0}
                  {...inv(`stock_${st.id}`)}
                />
              </Field>
            ))}
          </div>
        </fieldset>

        <fieldset className={f.fieldset}>
          <legend className={f.legend}>En la web</legend>
          <div className={f.form}>
            <label className={f.check}>
              <input type="checkbox" name="visible" defaultChecked={product ? !product.hidden : true} />
              <span>
                Visible en la web
                <small>Si lo desmarcas, nadie lo ve, pero no se borra.</small>
              </span>
            </label>
            <label className={f.check}>
              <input type="checkbox" name="onOrder" defaultChecked={product?.onOrder ?? false} />
              <span>
                Se puede reservar por encargo
                <small>Aunque no haya en tienda: lo pedís al proveedor cuando llega la reserva.</small>
              </span>
            </label>
            <label className={f.check}>
              <input type="checkbox" name="featured" defaultChecked={product?.featured ?? false} />
              <span>
                Destacado en portada
                <small>Sale en «Destacados».</small>
              </span>
            </label>
          </div>
        </fieldset>
      </aside>

      <div className={`${f.saveBar} ${s.bar}`}>
        <p className={`${f.saveMsg} ${state ? (state.ok ? f.ok : f.err) : ""}`} role="status">
          {state?.message ?? ""}
        </p>
        <Button type="submit" size="lg" disabled={pending} icon="check">
          {pending ? "Guardando…" : product ? "Guardar cambios" : "Crear producto"}
        </Button>
      </div>
    </form>
  );
}

/** Buscador de impresoras compatibles, con opción de dar de alta una nueva. */
function PrinterPicker({ value, onChange, brands }: { value: Printer[]; onChange: (p: Printer[]) => void; brands: Brand[] }) {
  const [q, setQ] = useState("");
  const [hits, setHits] = useState<Printer[]>([]);
  const [adding, setAdding] = useState(false);
  const [newBrand, setNewBrand] = useState(String(brands[0]?.id ?? ""));
  const [, start] = useTransition();

  useEffect(() => {
    if (q.trim().length < 2) return;
    const t = setTimeout(() => start(async () => setHits(await findPrinters(q))), 200);
    return () => clearTimeout(t);
  }, [q]);

  const add = (p: Printer) => {
    if (!value.some((v) => v.id === p.id)) onChange([...value, p]);
    setQ("");
    setHits([]);
  };
  const shown = q.trim().length >= 2 ? hits.filter((h) => !value.some((v) => v.id === h.id)) : [];

  return (
    <div className={s.printers}>
      <p className={s.plabel} id="pp-label">
        Impresoras compatibles <span>({value.length})</span>
      </p>
      {value.map((p) => (
        <input key={p.id} type="hidden" name="printers" value={p.id} />
      ))}
      {value.length > 0 ? (
        <ul className={s.chips} aria-labelledby="pp-label">
          {value.map((p) => (
            <li key={p.id}>
              {p.brand} {p.model}
              <button type="button" onClick={() => onChange(value.filter((v) => v.id !== p.id))}>
                <Icon name="close" size={14} />
                <span className="sr-only">
                  Quitar {p.brand} {p.model}
                </span>
              </button>
            </li>
          ))}
        </ul>
      ) : (
        <p className={s.note}>Todavía ninguna. Sin impresoras, este producto no sale al buscar por modelo.</p>
      )}
      <div className={s.psearch}>
        <label htmlFor="pp-q" className="sr-only">
          Buscar impresora para añadir
        </label>
        <Icon name="search" size={18} />
        <input
          id="pp-q"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Añadir impresora: escribe el modelo, p. ej. 2720"
          autoComplete="off"
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              if (shown[0]) add(shown[0]);
            }
          }}
        />
      </div>
      {shown.length > 0 && (
        <ul className={s.hits}>
          {shown.map((h) => (
            <li key={h.id}>
              <button type="button" onClick={() => add(h)}>
                <Icon name="plus" size={16} /> {h.brand} {h.model}
              </button>
            </li>
          ))}
        </ul>
      )}
      {q.trim().length >= 2 && shown.length === 0 && hits.length === 0 && (
        <div className={s.newp}>
          {!adding ? (
            <button type="button" className={s.link} onClick={() => setAdding(true)}>
              No está en la lista. Añadir «{q.trim()}» como impresora nueva
            </button>
          ) : (
            <>
              <label htmlFor="pp-brand">Marca de la impresora</label>
              <select id="pp-brand" value={newBrand} onChange={(e) => setNewBrand(e.target.value)}>
                {brands.map((b) => (
                  <option key={b.id} value={b.id}>
                    {b.name}
                  </option>
                ))}
              </select>
              <Button
                type="button"
                size="sm"
                variant="dark"
                onClick={() =>
                  start(async () => {
                    const r = await createPrinter(Number(newBrand), q);
                    if (r.printer) add(r.printer);
                    setAdding(false);
                    toast(r.message, r.ok ? "ok" : "err");
                  })
                }
              >
                Añadir
              </Button>
            </>
          )}
        </div>
      )}
    </div>
  );
}

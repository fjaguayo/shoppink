"use client";

import Link from "next/link";
import { useActionState, useEffect, useRef, useState } from "react";
import { useCart, type CartItem } from "./CartProvider";
import { ProductArt, modelCode } from "../product/ProductArt";
import { Icon } from "../ui/Icon";
import { ButtonLink, Notice, formatEur } from "../ui/ui";
import { ContactPreference, FormError, Honeypot, PrivacyCheck, SubmitButton, TextAreaField, TextField } from "../forms/FormKit";
import { submitReservation } from "@/lib/actions/public";
import { initialState, type FormState } from "@/lib/forms";
import { SHOW_PRICES } from "@/lib/shop";
import s from "./ReservationView.module.css";

export type StoreOption = {
  slug: string;
  name: string;
  address: string;
  hours: string;
  phone: string;
  tel: string;
  whatsapp: string | null;
};

type Live = { id: number; price: number; onOrder: boolean; stock: Record<string, number> };

export function ReservationView({ stores }: { stores: StoreOption[] }) {
  const cart = useCart();
  const [live, setLive] = useState<Record<number, Live> | null>(null);
  const [store, setStore] = useState<string>("");
  // Copia de la cesta al enviar, para enseñar el resumen después de vaciarla
  const [snap, setSnap] = useState<{ items: CartItem[]; total: number; store: string } | null>(null);

  // Precio y stock al momento (la cesta guardada puede tener días)
  const ids = cart.items.map((i) => i.id).join(",");
  useEffect(() => {
    if (!ids) return;
    const ctrl = new AbortController();
    fetch(`/api/reserva?ids=${ids}`, { signal: ctrl.signal })
      .then((r) => r.json())
      .then((d: { products: Live[] }) => setLive(Object.fromEntries(d.products.map((p) => [p.id, p]))))
      .catch(() => {});
    return () => ctrl.abort();
  }, [ids]);

  const [state, action] = useActionState(async (prev: FormState, fd: FormData) => {
    const res = await submitReservation(prev, fd);
    if (res.ok) cart.clear();
    return res;
  }, initialState);

  const lines = cart.items
    .filter((i) => !live || live[i.id])
    .map((i) => ({ ...i, price: live?.[i.id]?.price ?? i.price }));
  const gone = live ? cart.items.filter((i) => !live[i.id]) : [];
  const total = lines.reduce((a, b) => a + b.price * b.qty, 0);
  const count = lines.reduce((a, b) => a + b.qty, 0);

  // Al confirmar, lleva la vista arriba y el foco al título (lectores de pantalla)
  const successTitle = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    if (state.ok) {
      window.scrollTo({ top: 0 });
      successTitle.current?.focus();
    }
  }, [state.ok]);

  const shortIn = (slug: string) => (live ? lines.filter((l) => (live[l.id]?.stock[slug] ?? 0) < l.qty) : []);

  /* ---------- Reserva enviada ---------- */
  const done = state.ok ? snap : null;
  if (done) {
    const st = stores.find((x) => x.slug === done.store);
    const waText = encodeURIComponent(
      `Hola, acabo de hacer la reserva ${state.ref} en la web para recoger en ${st?.name}:\n` +
        done.items.map((i) => `· ${i.qty} × ${i.name} (${i.ref})`).join("\n"),
    );
    return (
      <main id="contenido" className={`wrap ${s.page}`}>
        <div className={s.success}>
          <div className={s.successIcon} aria-hidden="true">
            <Icon name="check" size={32} />
          </div>
          <h1 ref={successTitle} tabIndex={-1}>
            Reserva enviada
          </h1>
          <p className={s.refLine}>
            Número de reserva: <b>{state.ref}</b>
          </p>
          <ol className={s.steps}>
            <li>
              <b>Lo preparamos.</b> Comprobamos el stock y lo apartamos a tu nombre en {st?.name ?? "la tienda"}.
            </li>
            <li>
              <b>Te avisamos.</b> Te llamamos o escribimos para confirmarte {SHOW_PRICES ? "que está listo" : "el precio y cuándo lo tienes"}. Si hay que
              pedirlo, te decimos cuándo llega.
            </li>
            <li>
              <b>Pasas a recogerlo.</b> Pagas en el mostrador al recogerlo, sin pagos por adelantado.
            </li>
          </ol>
          <div className={s.summary}>
            {done.items.map((i) => (
              <p key={i.id}>
                <span>
                  {i.qty} × {i.name}
                </span>
                {SHOW_PRICES && <b>{formatEur(i.qty * i.price)}</b>}
              </p>
            ))}
            {SHOW_PRICES && (
              <p className={s.summaryTotal}>
                <span>Total a pagar en tienda</span>
                <b>{formatEur(done.total)}</b>
              </p>
            )}
          </div>
          {st && (
            <p className={s.storeLine}>
              <Icon name="pin" size={18} /> {st.name}: {st.address} · {st.hours} ·{" "}
              <a href={`tel:${st.tel}`}>{st.phone}</a>
            </p>
          )}
          <div className={s.successActions}>
            {st?.whatsapp && (
              <a className={s.wa} href={`https://wa.me/${st.whatsapp}?text=${waText}`} target="_blank" rel="noopener noreferrer">
                <Icon name="whatsapp" size={20} /> Enviar también por WhatsApp
              </a>
            )}
            <ButtonLink href="/" variant="secondary">
              Seguir mirando
            </ButtonLink>
          </div>
        </div>
      </main>
    );
  }

  /* ---------- Cesta vacía ---------- */
  if (!cart.items.length)
    return (
      <main id="contenido" className={`wrap ${s.page}`}>
        <div className={s.empty}>
          <Icon name="bag" size={40} />
          <h1>Tu reserva está vacía</h1>
          <p>Añade lo que necesites con el botón «Reservar» y lo recoges en tienda. No se paga nada por adelantado.</p>
          <div className={s.successActions}>
            <ButtonLink href="/tinta-y-toner" icon="drop">
              Ver tinta y tóner
            </ButtonLink>
            <ButtonLink href={SHOW_PRICES ? "/ofertas" : "/informatica"} variant="secondary">
              {SHOW_PRICES ? "Ver ofertas" : "Ver informática"}
            </ButtonLink>
          </div>
        </div>
      </main>
    );

  /* ---------- Cesta + formulario ---------- */
  return (
    <main id="contenido" className={`wrap ${s.page}`}>
      <header className={s.head}>
        <h1>Tu reserva</h1>
        <p>Lo apartamos en la tienda que elijas y lo pagas cuando pases a recogerlo.</p>
      </header>

      <div className={s.layout}>
        <section aria-labelledby="h-lines" className={s.linesBox}>
          <h2 id="h-lines" className="sr-only">
            Productos
          </h2>
          {gone.length > 0 && (
            <Notice tone="warn" title="Algún producto ya no está en la web">
              Hemos quitado de tu reserva: {gone.map((g) => g.name).join(", ")}.{" "}
              <button type="button" className={s.linkBtn} onClick={() => gone.forEach((g) => cart.remove(g.id))}>
                Entendido
              </button>
            </Notice>
          )}
          <ul className={s.lines}>
            {lines.map((l) => {
              const changed = SHOW_PRICES && live && Math.abs(live[l.id].price - cart.items.find((i) => i.id === l.id)!.price) > 0.001;
              return (
                <li key={l.id} className={s.line}>
                  <div className={s.thumb}>
                    {l.image ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={l.image} alt="" />
                    ) : (
                      <ProductArt kind={l.kind} ink={l.ink} code={l.kind === "cartridge" || l.kind === "toner" ? modelCode(l.name) : undefined} />
                    )}
                  </div>
                  <div className={s.lineInfo}>
                    <Link href={`/producto/${l.slug}`} className={s.lineName}>
                      {l.name}
                    </Link>
                    <p className={s.lineRef}>
                      Ref. {l.ref}
                      {SHOW_PRICES && <> · {formatEur(l.price)} / ud.</>}
                    </p>
                    {changed && <p className={s.changed}>El precio ha cambiado desde que lo añadiste.</p>}
                    {live && live[l.id].onOrder && !Object.values(live[l.id].stock).some((q) => q > 0) ? (
                      <p className={s.lineStock}>Por encargo: te confirmamos cuándo llega</p>
                    ) : live && (
                      <p className={s.lineStock}>
                        {stores.map((st) => {
                          const q = live[l.id]?.stock[st.slug] ?? 0;
                          return (
                            <span key={st.slug} className={q >= l.qty ? s.has : q > 0 ? s.few : s.none}>
                              {st.name}: {q >= 10 ? "disponible" : q > 0 ? `${q} ud${q === 1 ? "." : "s."}` : "sin stock"}
                            </span>
                          );
                        })}
                      </p>
                    )}
                  </div>
                  <div className={s.lineQty} role="group" aria-label={`Cantidad de ${l.name}`}>
                    <button type="button" onClick={() => cart.setQty(l.id, l.qty - 1)} disabled={l.qty <= 1} aria-label="Quitar una unidad">
                      <Icon name="minus" size={16} />
                    </button>
                    <output aria-live="polite">{l.qty}</output>
                    <button type="button" onClick={() => cart.setQty(l.id, l.qty + 1)} disabled={l.qty >= 20} aria-label="Añadir una unidad">
                      <Icon name="plus" size={16} />
                    </button>
                  </div>
                  {SHOW_PRICES && <p className={s.lineTotal}>{formatEur(l.price * l.qty)}</p>}
                  <button type="button" className={s.remove} onClick={() => cart.remove(l.id)} aria-label={`Quitar ${l.name} de la reserva`}>
                    <Icon name="close" size={18} />
                  </button>
                </li>
              );
            })}
          </ul>
          <div className={s.totalRow}>
            <span>
              Total ({count} {count === 1 ? "producto" : "productos"})
            </span>
            {SHOW_PRICES && <b>{formatEur(total)}</b>}
          </div>
          <p className={s.vat}>
            {SHOW_PRICES ? "IVA incluido. Se paga al recogerlo, en la tienda." : "Te confirmamos el precio antes de preparar nada. Se paga al recogerlo, en la tienda."}
          </p>
        </section>

        <section aria-labelledby="h-form" className={s.formBox}>
          <h2 id="h-form">¿Dónde lo recoges?</h2>
          <form action={action} className={s.form} noValidate onSubmit={() => setSnap({ items: lines, total, store })}>
            <input type="hidden" name="items" value={JSON.stringify(lines.map((l) => ({ id: l.id, qty: l.qty })))} />
            <FormError state={state} />
            {state.errors?.items && <Notice tone="err">{state.errors.items}</Notice>}

            <fieldset className={s.storePick} aria-describedby={state.errors?.tienda ? "tienda-error" : undefined}>
              <legend className="sr-only">Tienda de recogida</legend>
              {stores.map((st) => {
                const short = shortIn(st.slug);
                return (
                  <label key={st.slug} className={s.storeOpt}>
                    <input type="radio" name="tienda" value={st.slug} checked={store === st.slug} onChange={() => setStore(st.slug)} />
                    <span className={s.storeCard}>
                      <b>{st.name}</b>
                      <span>{st.address}</span>
                      <span>{st.hours}</span>
                      {live && (
                        <span className={short.length ? s.storeWarn : s.storeOk}>
                          {short.length
                            ? `${short.length === lines.length ? "Hay que pedirlo" : `Falta stock de ${short.length} ${short.length === 1 ? "producto" : "productos"}`}: te avisamos cuando llegue`
                            : "Todo disponible para recoger"}
                        </span>
                      )}
                    </span>
                  </label>
                );
              })}
              {state.errors?.tienda && (
                <p id="tienda-error" className={s.err}>
                  <Icon name="alert" size={16} /> {state.errors.tienda}
                </p>
              )}
            </fieldset>

            <h2 className={s.formH}>Tus datos</h2>
            <TextField name="nombre" label="Nombre" autoComplete="name" state={state} idPrefix="reserva" />
            <TextField
              name="telefono"
              label="Teléfono"
              type="tel"
              inputMode="tel"
              autoComplete="tel"
              hint="Para avisarte cuando esté listo."
              state={state}
              idPrefix="reserva"
            />
            <TextField name="email" label="Correo electrónico" type="email" autoComplete="email" optional state={state} idPrefix="reserva" />
            <TextAreaField name="mensaje" label="Comentario" optional rows={3} placeholder="Por ejemplo: paso el jueves por la mañana" state={state} idPrefix="reserva" />
            <ContactPreference state={state} idPrefix="reserva" />
            <PrivacyCheck state={state} idPrefix="reserva" />
            <Honeypot />
            <SubmitButton pendingText="Enviando reserva…">{SHOW_PRICES ? `Enviar reserva · ${formatEur(total)}` : "Enviar reserva"}</SubmitButton>
            <p className={s.fine}>No se cobra nada ahora. Te confirmamos la reserva por teléfono o mensaje{SHOW_PRICES ? "" : ", con el precio"}.</p>
          </form>
        </section>
      </div>
    </main>
  );
}

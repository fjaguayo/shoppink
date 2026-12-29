import Link from "next/link";
import { notFound } from "next/navigation";
import { getRequest } from "@/lib/admin/queries";
import { KIND_LABEL, PREF_LABEL, fmtDate, eurCents } from "@/lib/admin/labels";
import { refCode } from "@/lib/forms";
import { telHref } from "@/lib/site";
import { Icon } from "@/components/ui/Icon";
import { RequestForm } from "@/components/admin/RequestForm";
import s from "@/components/admin/admin.module.css";
import r from "@/components/admin/requests.module.css";

export const metadata = { title: "Solicitud" };

const META_LABEL: Record<string, string> = {
  empresa: "Empresa",
  plan: "Plan",
  volumen: "Copias al mes",
  color: "¿Color?",
  product: "Producto",
  productRef: "Referencia",
  subject: "Asunto",
};

export default async function Solicitud({ params }: PageProps<"/admin/solicitudes/[id]">) {
  const row = await getRequest(Number((await params).id));
  if (!row) notFound();
  const { r: q, store } = row;
  const total = q.items?.reduce((a, i) => a + i.qty * i.unitCents, 0) ?? 0;
  // Las reservas hechas sin precios en la web llegan a 0 €
  const priced = total > 0;
  const wa = q.phone ? `https://wa.me/34${q.phone.replace(/\D/g, "").slice(-9)}` : null;
  return (
    <>
      <Link href="/admin/solicitudes" className={s.back}>
        <Icon name="arrow" size={14} className={s.flip} /> Reservas y solicitudes
      </Link>
      <div className={s.head}>
        <div>
          <h1>
            {KIND_LABEL[q.kind]} de {q.name}
          </h1>
          <p>
            {refCode(q.id, q.kind)} · llegó el {fmtDate(q.createdAt)}
          </p>
        </div>
      </div>
      <div className={s.grid2}>
        <div>
          <section className={s.panel} aria-labelledby="cli">
            <h2 id="cli">Cliente</h2>
            <dl className={r.dl}>
              <dt>Nombre</dt>
              <dd>{q.name}</dd>
              {q.phone && (
                <>
                  <dt>Teléfono</dt>
                  <dd>
                    <a href={telHref(q.phone)}>{q.phone}</a>
                    {wa && (
                      <>
                        {" · "}
                        <a href={wa} target="_blank" rel="noreferrer">
                          Abrir WhatsApp
                        </a>
                      </>
                    )}
                  </dd>
                </>
              )}
              {q.email && (
                <>
                  <dt>Correo</dt>
                  <dd>
                    <a href={`mailto:${q.email}`}>{q.email}</a>
                  </dd>
                </>
              )}
              {q.contactPreference && (
                <>
                  <dt>Prefiere</dt>
                  <dd>{PREF_LABEL[q.contactPreference]}</dd>
                </>
              )}
              {store && (
                <>
                  <dt>Tienda</dt>
                  <dd>{store.name}</dd>
                </>
              )}
              {Object.entries(q.meta ?? {}).map(([k, v]) => (
                <div key={k} style={{ display: "contents" }}>
                  <dt>{META_LABEL[k] ?? k}</dt>
                  <dd>{v}</dd>
                </div>
              ))}
            </dl>
          </section>

          {q.items && q.items.length > 0 && (
            <section className={s.panel} aria-labelledby="art">
              <h2 id="art">Artículos reservados</h2>
              <div className={s.tableWrap} tabIndex={0} role="region" aria-label="Tabla de artículos">
                <table className={s.table}>
                  <thead>
                    <tr>
                      <th scope="col">Producto</th>
                      <th scope="col" className={s.num}>
                        Uds.
                      </th>
                      {priced && (
                        <>
                          <th scope="col" className={s.num}>
                            Precio
                          </th>
                          <th scope="col" className={s.num}>
                            Total
                          </th>
                        </>
                      )}
                    </tr>
                  </thead>
                  <tbody>
                    {q.items.map((i) => (
                      <tr key={i.productId}>
                        <td>
                          <Link href={`/admin/productos/${i.productId}`}>{i.name}</Link>
                          <br />
                          <span className={s.muted}>Ref. {i.ref}</span>
                        </td>
                        <td className={s.num}>{i.qty}</td>
                        {priced && (
                          <>
                            <td className={s.num}>{eurCents(i.unitCents)}</td>
                            <td className={s.num}>{eurCents(i.qty * i.unitCents)}</td>
                          </>
                        )}
                      </tr>
                    ))}
                    {priced && (
                      <tr>
                        <th scope="row" colSpan={3}>
                          Total a cobrar al recoger
                        </th>
                        <td className={s.num}>
                          <b>{eurCents(total)}</b>
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
              <p className={s.muted} style={{ marginTop: "0.5rem" }}>
                {priced ? "Precios del momento en que se hizo la reserva." : "La web no muestra precios: confírmaselo al cliente al contestar."} El stock no se descuenta solo: cuando lo apartes, bájalo en Productos.
              </p>
            </section>
          )}

          {q.message && (
            <section className={s.panel} aria-labelledby="msg">
              <h2 id="msg">Mensaje</h2>
              <p className={r.msg}>{q.message}</p>
            </section>
          )}
        </div>
        <RequestForm id={q.id} status={q.status} notes={q.adminNotes ?? ""} kind={q.kind} />
      </div>
    </>
  );
}

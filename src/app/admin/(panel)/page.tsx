import Link from "next/link";
import { dashboard } from "@/lib/admin/queries";
import { KIND_LABEL, STATUS_LABEL, fmtDate } from "@/lib/admin/labels";
import { SHOW_PRICES } from "@/lib/shop";
import { ButtonLink } from "@/components/ui/ui";
import s from "@/components/admin/admin.module.css";

export const metadata = { title: "Resumen" };

export default async function AdminHome() {
  const d = await dashboard();
  return (
    <>
      <div className={s.head}>
        <div>
          <h1>Resumen</h1>
          <p>Lo que necesita tu atención hoy.</p>
        </div>
        <ButtonLink href="/admin/productos/nuevo" icon="plus">
          Nuevo producto
        </ButtonLink>
      </div>

      <div className={s.stats}>
        <Link href="/admin/solicitudes?estado=nueva" className={`${s.stat} ${d.newCount ? s.statHot : ""}`}>
          <b>{d.newCount}</b>
          <span>Solicitudes sin atender</span>
        </Link>
        <Link href="/admin/productos?ver=agotados" className={s.stat}>
          <b>{d.soldOut}</b>
          <span>Agotados en las dos tiendas</span>
        </Link>
        {SHOW_PRICES ? (
          <Link href="/admin/productos?ver=ofertas" className={s.stat}>
            <b>{d.offers}</b>
            <span>Productos en oferta</span>
          </Link>
        ) : (
          <Link href="/admin/productos" className={s.stat}>
            <b>{d.onOrder}</b>
            <span>Se pueden reservar por encargo</span>
          </Link>
        )}
        <Link href="/admin/productos" className={s.stat}>
          <b>{d.total}</b>
          <span>Productos{d.hidden ? ` (${d.hidden} ocultos)` : ""}</span>
        </Link>
      </div>

      <div className={s.grid2}>
        <section className={s.panel} aria-labelledby="ult">
          <div className={s.panelHead}>
            <h2 id="ult">Últimas solicitudes</h2>
            <Link href="/admin/solicitudes">Ver todas</Link>
          </div>
          {d.latest.length === 0 ? (
            <p className={s.empty}>Todavía no ha llegado ninguna.</p>
          ) : (
            <ul className={s.rows}>
              {d.latest.map((r) => (
                <li key={r.id}>
                  <span>
                    <Link href={`/admin/solicitudes/${r.id}`}>
                      {KIND_LABEL[r.kind]} de {r.name}
                    </Link>
                    <br />
                    <span className={s.muted}>{fmtDate(r.createdAt)}</span>
                  </span>
                  <span className={`${s.st} ${s[`st_${r.status}`]}`}>{STATUS_LABEL[r.status]}</span>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className={s.panel} aria-labelledby="rep">
          <div className={s.panelHead}>
            <h2 id="rep">Para reponer</h2>
            <Link href="/admin/productos?ver=sin-stock">Ver en la tabla</Link>
          </div>
          {d.restock.length === 0 ? (
            <p className={s.empty}>Nada que reponer.</p>
          ) : (
            <ul className={s.rows}>
              {d.restock.map((p) => (
                <li key={p.id}>
                  <Link href={`/admin/productos/${p.id}`}>{p.name}</Link>
                  <span className={s.muted} style={{ whiteSpace: "nowrap" }}>
                    {p.missing.length === p.stores ? "Agotado" : `Falta en ${p.missing.join(", ")}`}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </>
  );
}

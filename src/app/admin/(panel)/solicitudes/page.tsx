import Link from "next/link";
import { listRequests } from "@/lib/admin/queries";
import { KIND_LABEL, STATUS_LABEL, fmtDate, eurCents } from "@/lib/admin/labels";
import s from "@/components/admin/admin.module.css";
import r from "@/components/admin/requests.module.css";

export const metadata = { title: "Reservas y solicitudes" };

const STATUSES = [["", "Pendientes"], ["nueva", "Nuevas"], ["en-curso", "En curso"], ["lista", "Listas para recoger"], ["cerrada", "Cerradas"], ["todas", "Todas"]] as const;
const KINDS = [["", "Todo"], ["reserva", "Reservas"], ["consulta", "Consultas"], ["contacto", "Contacto"], ["fotocopiadora", "Fotocopiadoras"]] as const;

export default async function Solicitudes({ searchParams }: PageProps<"/admin/solicitudes">) {
  const sp = await searchParams;
  const estado = typeof sp.estado === "string" ? sp.estado : "";
  const tipo = typeof sp.tipo === "string" ? sp.tipo : "";
  let rows = await listRequests({ status: estado && estado !== "todas" ? estado : undefined, kind: tipo || undefined });
  if (!estado) rows = rows.filter((x) => x.r.status !== "cerrada");
  const href = (k: string, v: string) => {
    const q = new URLSearchParams({ ...(estado && { estado }), ...(tipo && { tipo }) });
    if (v) q.set(k, v);
    else q.delete(k);
    const str = q.toString();
    return `/admin/solicitudes${str ? `?${str}` : ""}`;
  };
  return (
    <>
      <div className={s.head}>
        <div>
          <h1>Reservas y solicitudes</h1>
          <p>Todo lo que llega desde la web: reservas para recoger, consultas, contacto y presupuestos de fotocopiadora.</p>
        </div>
      </div>
      <nav className={r.tabs} aria-label="Estado">
        {STATUSES.map(([v, l]) => (
          <Link key={v} href={href("estado", v)} aria-current={estado === v ? "page" : undefined}>
            {l}
          </Link>
        ))}
      </nav>
      <nav className={r.kinds} aria-label="Tipo">
        {KINDS.map(([v, l]) => (
          <Link key={v} href={href("tipo", v)} aria-current={tipo === v ? "page" : undefined}>
            {l}
          </Link>
        ))}
      </nav>

      {rows.length === 0 ? (
        <div className={s.panel}>
          <p className={s.empty}>No hay nada aquí. Cuando alguien reserve o escriba desde la web, aparecerá en esta lista.</p>
        </div>
      ) : (
        <ul className={r.list}>
          {rows.map(({ r: q, store }) => {
            const total = q.items?.reduce((a, i) => a + i.qty * i.unitCents, 0);
            return (
              <li key={q.id} className={q.status === "nueva" ? r.isNew : undefined}>
                <Link href={`/admin/solicitudes/${q.id}`} className={r.item}>
                  <span className={r.kind}>{KIND_LABEL[q.kind]}</span>
                  <span className={r.who}>
                    <b>{q.name}</b>
                    <span>
                      {q.kind === "reserva" && q.items
                        ? `${q.items.reduce((a, i) => a + i.qty, 0)} artículos${store ? ` · recoge en ${store}` : ""}`
                        : (q.message ?? "").slice(0, 90) || (store ? `Tienda: ${store}` : "")}
                    </span>
                  </span>
                  <span className={r.total}>{total ? eurCents(total) : ""}</span>
                  <span className={r.date}>{fmtDate(q.createdAt)}</span>
                  <span className={`${s.st} ${s[`st_${q.status}`]}`}>{STATUS_LABEL[q.status]}</span>
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </>
  );
}

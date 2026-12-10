import type { Store } from "@/db/schema";
import { openStatus } from "@/lib/hours";
import { telHref } from "@/lib/site";
import { Icon } from "../ui/Icon";
import { MapEmbed } from "./MapEmbed";
import s from "./Stores.module.css";

/** Las dos tiendas con horario, estado de apertura, teléfono y mapa. */
export function Stores({ stores, headingLevel = 2, withMaps = true }: { stores: Store[]; headingLevel?: 2 | 3; withMaps?: boolean }) {
  const H = headingLevel === 2 ? "h2" : "h3";
  const today = new Date().toISOString().slice(0, 10);
  return (
    <ul className={s.stores}>
      {stores.map((st) => {
        const status = openStatus(st.hoursSpec);
        const notice = st.notice && (!st.noticeUntil || st.noticeUntil >= today) ? st.notice : null;
        const full = `${st.address}, ${st.postalCode} ${st.city}`;
        return (
          <li key={st.slug} id={st.slug} className={s.store}>
            <div className={s.body}>
              <H className={s.name}>{st.name}</H>
              {status && (
                <p className={`${s.status} ${status.open ? s.open : s.closed}`}>
                  <span className={s.dot} aria-hidden="true" />
                  {status.text}
                </p>
              )}
              {notice && (
                <p className={s.notice}>
                  <Icon name="info" size={16} /> {notice}
                </p>
              )}
              <address className={s.address}>
                <Icon name="pin" size={18} />
                <span>
                  {st.address}
                  <br />
                  {st.postalCode} {st.city} ({st.province})
                </span>
              </address>
              <div className={s.hours}>
                <Icon name="clock" size={18} />
                <ul>
                  {st.hours.split("\n").map((h) => (
                    <li key={h}>{h}</li>
                  ))}
                </ul>
              </div>
              <div className={s.actions}>
                <a href={`tel:${telHref(st.phone)}`} className={s.call}>
                  <Icon name="phone" size={18} />
                  <span>
                    Llamar <b>{st.phone}</b>
                  </span>
                </a>
                {st.whatsapp && (
                  <a href={`https://wa.me/${telHref(st.whatsapp).replace("+", "")}`} className={s.wa} target="_blank" rel="noopener noreferrer">
                    <Icon name="whatsapp" size={18} /> WhatsApp
                  </a>
                )}
                {st.mapsUrl && (
                  <a href={st.mapsUrl} className={s.route} target="_blank" rel="noopener noreferrer">
                    <Icon name="arrow" size={18} /> Cómo llegar<span className="sr-only"> a {st.name} (Google Maps, se abre en otra pestaña)</span>
                  </a>
                )}
              </div>
            </div>
            {withMaps && <MapEmbed query={full} title={`Mapa de la tienda de ${st.name}`} mapsUrl={st.mapsUrl} />}
          </li>
        );
      })}
    </ul>
  );
}

"use client";

import { useState } from "react";
import { useConsent } from "../layout/CookieBanner";
import { Icon } from "../ui/Icon";
import s from "./Stores.module.css";

/**
 * Mapa de Google solo si la persona lo acepta (cookies de terceros).
 * Si no, se muestra un aviso con botón para cargarlo una vez y el enlace a Google Maps.
 */
export function MapEmbed({ query, title, mapsUrl }: { query: string; title: string; mapsUrl: string | null }) {
  const consent = useConsent();
  const [once, setOnce] = useState(false);
  const show = consent === "accepted" || once;
  if (show)
    return (
      <iframe
        className={s.map}
        title={title}
        src={`https://www.google.com/maps?q=${encodeURIComponent(query)}&output=embed`}
        loading="lazy"
        referrerPolicy="no-referrer-when-downgrade"
      />
    );
  return (
    <div className={s.mapPlaceholder}>
      <Icon name="pin" size={28} />
      <p>El mapa lo carga Google, que instala sus propias cookies.</p>
      <div className={s.mapActions}>
        <button type="button" onClick={() => setOnce(true)} disabled={consent === "pending"}>
          Mostrar mapa
        </button>
        {mapsUrl && (
          <a href={mapsUrl} target="_blank" rel="noopener noreferrer">
            Abrir en Google Maps<span className="sr-only"> (se abre en otra pestaña)</span>
          </a>
        )}
      </div>
    </div>
  );
}

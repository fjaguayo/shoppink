"use client";

import Link from "next/link";
import { useSyncExternalStore } from "react";
import { CONSENT_COOKIE, type Consent } from "@/lib/consent";
import s from "./CookieBanner.module.css";

export type { Consent };

/*
  La web no usa analítica ni publicidad. Lo único opcional son los mapas
  de Google insertados (cargan cookies de terceros): solo se muestran si
  la persona los acepta. "Rechazar" y "Aceptar" tienen el mismo peso.
*/
const KEY = "shoppink-consent-v1";



const listeners = new Set<() => void>();
function getConsent(): Consent {
  try {
    const v = localStorage.getItem(KEY) ?? document.cookie.match(/(?:^|; )shoppink_consent=(\w+)/)?.[1];
    return v === "accepted" || v === "rejected" ? v : null;
  } catch {
    return null;
  }
}
export function setConsent(v: Consent) {
  if (v) {
    localStorage.setItem(KEY, v);
    document.cookie = `${CONSENT_COOKIE}=${v}; Max-Age=31536000; Path=/; SameSite=Lax`;
  } else {
    localStorage.removeItem(KEY);
    document.cookie = `${CONSENT_COOKIE}=; Max-Age=0; Path=/; SameSite=Lax`;
  }
  listeners.forEach((l) => l());
}
function subscribe(l: () => void) {
  listeners.add(l);
  const onStorage = (e: StorageEvent) => e.key === KEY && l();
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(l);
    window.removeEventListener("storage", onStorage);
  };
}

/**
 * Estado del consentimiento. En el servidor devuelve lo que diga la cookie si se conoce
 * (initial) o "pending" para no pintar nada.
 */
export function useConsent(initial: Consent | "pending" = "pending"): Consent | "pending" {
  return useSyncExternalStore(subscribe, getConsent, () => initial);
}

export function CookieBanner({ initial }: { initial: Consent }) {
  const consent = useConsent(initial);
  if (consent !== null) return null;
  return (
    <section className={s.banner} aria-labelledby="cookies-title" aria-describedby="cookies-text">
      <div className={s.inner}>
        <div>
          <h2 id="cookies-title" className={s.title}>
            Cookies y mapas
          </h2>
          <p id="cookies-text" className={s.text}>
            Solo usamos lo necesario para que la web funcione y recordar tu reserva. Si aceptas, también mostraremos los
            mapas de Google, que instalan sus propias cookies. <Link href="/cookies">Más información sobre cookies</Link>
          </p>
        </div>
        <div className={s.actions}>
          <button type="button" className={s.btn} onClick={() => setConsent("rejected")}>
            Rechazar
          </button>
          <button type="button" className={s.btn} onClick={() => setConsent("accepted")}>
            Aceptar
          </button>
        </div>
      </div>
    </section>
  );
}

/** Enlace del pie para cambiar la elección. */
export function CookieSettingsLink() {
  return (
    <button type="button" className={s.link} onClick={() => setConsent(null)}>
      Configurar cookies
    </button>
  );
}

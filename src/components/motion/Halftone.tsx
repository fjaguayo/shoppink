"use client";

import { useEffect, useRef } from "react";
import s from "./Halftone.module.css";

/**
 * Revela su contenido con una trama de semitono que se va cerrando,
 * una sola vez, cuando entra en pantalla. En la ficha, al cambiar de foto en la galería.
 * Con movimiento reducido aparece sin más.
 */
export function Halftone({
  children,
  className = "",
  skipIfVisible = true,
}: {
  children: React.ReactNode;
  className?: string;
  /** Si ya está a la vista al montarse (carga de la página), no se anima: evita un parpadeo y no retrasa nada */
  skipIfVisible?: boolean;
}) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches || !("IntersectionObserver" in window)) {
      el.dataset.ht = "done";
      return;
    }
    const r = el.getBoundingClientRect();
    if (skipIfVisible && r.top < window.innerHeight && r.bottom > 0) {
      el.dataset.ht = "done";
      return;
    }
    el.dataset.ht = "wait";
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        el.dataset.ht = "run";
        io.disconnect();
      },
      { rootMargin: "0px 0px -10% 0px" },
    );
    io.observe(el);
    // La capa de trama (::after) es la que termina más tarde
    const end = (e: AnimationEvent) => {
      if (e.animationName.includes("htOut")) el.dataset.ht = "done";
    };
    el.addEventListener("animationend", end);
    return () => {
      io.disconnect();
      el.removeEventListener("animationend", end);
    };
  }, [skipIfVisible]);
  return (
    <div ref={ref} className={`${s.ht} ${className}`}>
      {children}
    </div>
  );
}

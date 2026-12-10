"use client";

import { useEffect, useState } from "react";
import { Icon } from "@/components/ui/Icon";
import s from "./admin.module.css";

type Msg = { id: number; text: string; tone: "ok" | "err" };

/** Muestra un aviso breve abajo: toast("Guardado"). */
export function toast(text: string, tone: "ok" | "err" = "ok") {
  window.dispatchEvent(new CustomEvent("admin-toast", { detail: { text, tone } }));
}

export function AdminToast() {
  const [msg, setMsg] = useState<Msg | null>(null);
  useEffect(() => {
    const on = (e: Event) => {
      const d = (e as CustomEvent<{ text: string; tone: "ok" | "err" }>).detail;
      setMsg({ id: Date.now(), ...d });
    };
    window.addEventListener("admin-toast", on);
    return () => window.removeEventListener("admin-toast", on);
  }, []);
  useEffect(() => {
    if (!msg) return;
    const t = setTimeout(() => setMsg(null), msg.tone === "err" ? 8000 : 3500);
    return () => clearTimeout(t);
  }, [msg]);
  return (
    <div className={s.toastHost} role="status" aria-live="polite">
      {msg && (
        <div key={msg.id} className={`${s.toast} ${msg.tone === "err" ? s.toastErr : ""}`}>
          <Icon name={msg.tone === "err" ? "alert" : "check"} size={18} />
          {msg.text}
        </div>
      )}
    </div>
  );
}

import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getAdmin } from "@/lib/admin/auth";
import { Logo } from "@/components/brand/Logo";
import { LoginForm } from "./LoginForm";
import s from "./entrar.module.css";

export const metadata: Metadata = { title: "Acceso al panel", robots: { index: false, follow: false } };

export default async function EntrarPage() {
  if (await getAdmin()) redirect("/admin");
  return (
    <main id="contenido" className={s.page}>
      <div className={s.card}>
        <Logo href="/" animate={false} />
        <h1>Panel de la tienda</h1>
        <p>Entra con tu usuario para gestionar productos, precios, stock y reservas.</p>
        <LoginForm />
      </div>
      <div className="cmyk-bar" aria-hidden="true" />
    </main>
  );
}

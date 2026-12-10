"use server";

import { redirect } from "next/navigation";
import { headers } from "next/headers";
import { eq } from "drizzle-orm";
import { db, schema as t } from "@/db/client";
import { verifyPassword } from "@/lib/auth/password";
import { createSession, destroySession, loginBlocked, loginFailed, loginOk } from "./auth";

export type LoginState = { error?: string; user?: string };

export async function login(_: LoginState, fd: FormData): Promise<LoginState> {
  const user = String(fd.get("usuario") ?? "").trim().toLowerCase();
  const pass = String(fd.get("contrasena") ?? "");
  if (!user || !pass) return { error: "Escribe tu usuario y tu contraseña.", user };
  const ip = (await headers()).get("x-forwarded-for")?.split(",")[0] ?? "local";
  const key = `${user}|${ip}`;
  if (loginBlocked(key)) return { error: "Demasiados intentos seguidos. Espera 5 minutos y vuelve a probar.", user };

  const [row] = await db.select().from(t.adminUsers).where(eq(t.adminUsers.username, user));
  const ok = row ? await verifyPassword(pass, row.passwordHash) : false;
  if (!row || !ok) {
    loginFailed(key);
    return { error: "El usuario o la contraseña no son correctos.", user };
  }
  loginOk(key);
  await createSession(row.id);
  const next = String(fd.get("next") ?? "");
  redirect(next.startsWith("/admin") ? next : "/admin");
}

export async function logout() {
  await destroySession();
  redirect("/admin/entrar");
}

import "server-only";
import { cache } from "react";
import { createHash, randomBytes } from "node:crypto";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { eq, lt } from "drizzle-orm";
import { db, schema as t } from "@/db/client";

const COOKIE = "shoppink_admin";
const DAYS = 14;
const sha = (s: string) => createHash("sha256").update(s).digest("hex");

/** Crea la sesión: el token va en una cookie httpOnly y en la base de datos solo su hash. */
export async function createSession(userId: number) {
  const token = randomBytes(32).toString("base64url");
  const expires = new Date(Date.now() + DAYS * 864e5);
  await db.delete(t.adminSessions).where(lt(t.adminSessions.expiresAt, new Date().toISOString()));
  await db.insert(t.adminSessions).values({ id: sha(token), userId, expiresAt: expires.toISOString() });
  (await cookies()).set(COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    expires,
  });
}

export async function destroySession() {
  const jar = await cookies();
  const token = jar.get(COOKIE)?.value;
  if (token) await db.delete(t.adminSessions).where(eq(t.adminSessions.id, sha(token)));
  jar.delete(COOKIE);
}

/** Usuario de la sesión actual, o null. Se calcula una vez por petición. */
export const getAdmin = cache(async () => {
  const token = (await cookies()).get(COOKIE)?.value;
  if (!token) return null;
  const [row] = await db
    .select({ id: t.adminUsers.id, username: t.adminUsers.username, name: t.adminUsers.displayName, expiresAt: t.adminSessions.expiresAt })
    .from(t.adminSessions)
    .innerJoin(t.adminUsers, eq(t.adminSessions.userId, t.adminUsers.id))
    .where(eq(t.adminSessions.id, sha(token)));
  if (!row || row.expiresAt < new Date().toISOString()) return null;
  return { id: row.id, username: row.username, name: row.name };
});

/** Para páginas y acciones del panel: si no hay sesión, a la pantalla de acceso. */
export async function requireAdmin() {
  const admin = await getAdmin();
  if (!admin) redirect("/admin/entrar");
  return admin;
}

/* Freno sencillo a los intentos de acceso: 5 fallos seguidos bloquean 5 minutos. */
const attempts = new Map<string, { n: number; until: number }>();
export function loginBlocked(key: string) {
  const a = attempts.get(key);
  return !!a && a.until > Date.now();
}
export function loginFailed(key: string) {
  const a = attempts.get(key) ?? { n: 0, until: 0 };
  a.n += 1;
  if (a.n >= 5) {
    a.until = Date.now() + 5 * 60_000;
    a.n = 0;
  }
  attempts.set(key, a);
}
export function loginOk(key: string) {
  attempts.delete(key);
}

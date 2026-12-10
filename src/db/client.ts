import { createClient, type Client } from "@libsql/client";
import { drizzle } from "drizzle-orm/libsql";
import * as schema from "./schema";

/*
  Conexión única. En local: archivo SQLite (DATABASE_URL=file:./data/shoppink.db).
  En producción con Turso: DATABASE_URL=libsql://… y DATABASE_AUTH_TOKEN.
*/
const url = process.env.DATABASE_URL ?? "file:./data/shoppink.db";

const globalForDb = globalThis as unknown as { __libsql?: Client };

export const libsql =
  globalForDb.__libsql ??
  createClient({
    url,
    authToken: process.env.DATABASE_AUTH_TOKEN,
  });

if (!globalForDb.__libsql) {
  // SQLite no aplica las claves foráneas si no se activan en cada conexión
  void libsql.execute("PRAGMA foreign_keys = ON").catch(() => {});
}
if (process.env.NODE_ENV !== "production") globalForDb.__libsql = libsql;

export const db = drizzle(libsql, { schema });
export { schema };

/*
  Aplica las migraciones SQL de src/db/migrations en orden y anota cuáles
  se han aplicado en la tabla _migrations. Uso: npm run db:migrate
*/
import { readdirSync, readFileSync, mkdirSync } from "node:fs";
import { join } from "node:path";
import { createClient } from "@libsql/client";

export async function migrate(url = process.env.DATABASE_URL ?? "file:./data/shoppink.db") {
  if (url.startsWith("file:")) mkdirSync("data", { recursive: true });
  const client = createClient({ url, authToken: process.env.DATABASE_AUTH_TOKEN });
  await client.execute(
    "CREATE TABLE IF NOT EXISTS _migrations (name TEXT PRIMARY KEY, applied_at TEXT NOT NULL DEFAULT (datetime('now')))",
  );
  const done = new Set((await client.execute("SELECT name FROM _migrations")).rows.map((r) => String(r.name)));
  const dir = join(process.cwd(), "src", "db", "migrations");
  const files = readdirSync(dir)
    .filter((f) => f.endsWith(".sql"))
    .sort();
  for (const f of files) {
    if (done.has(f)) continue;
    const sql = readFileSync(join(dir, f), "utf8");
    await client.executeMultiple(sql);
    await client.execute({ sql: "INSERT INTO _migrations (name) VALUES (?)", args: [f] });
    console.log(`Migración aplicada: ${f}`);
  }
  client.close();
}

if (process.argv[1]?.endsWith("migrate.ts")) {
  migrate().catch((e) => {
    console.error(e);
    process.exit(1);
  });
}

/*
  Carga en la web los artículos de las tarifas de los proveedores, sin precios.

    npm run db:catalogo -- tarifa-depau.csv catalogo-digalco.csv

  Opciones:
    --prueba         enseña qué haría, sin tocar la base de datos
    --dejar-demo     no oculta los productos inventados del seed

  Se puede repetir con una tarifa nueva: los artículos que ya están solo cambian de
  disponibilidad (y de foto, si no tenían), así que no se pierde lo editado en el panel.
  Los que ya no vienen en la tarifa dejan de poder encargarse.
*/
import { readFileSync } from "node:fs";
import { createClient, type InStatement } from "@libsql/client";
import { searchable, slugify } from "../lib/slug";
import { EXTRA_CATEGORIES } from "./catalogo/categorias";
import { CONSUMABLES } from "./catalogo/compatibles";
import { leerTarifa, type Articulo } from "./catalogo/leer";
import { migrate } from "./migrate";
import { CATEGORIES, PRINTER_GROUPS, PRODUCTS } from "./seed-data";

const CHUNK = 200;
const key = (source: string, code: string) => `${source}|${code}`;

async function main() {
  const args = process.argv.slice(2);
  const dry = args.includes("--prueba");
  const files = args.filter((a) => !a.startsWith("--"));
  if (!files.length) throw new Error("Indica al menos un fichero: npm run db:catalogo -- tarifa.csv");

  const lists = files.map((f) => leerTarifa(readFileSync(f)));
  for (const l of lists) {
    const skipped = Object.entries(l.skipped).map(([k, n]) => `${n} ${k}`);
    console.log(`${l.source}: ${l.items.length} artículos${skipped.length ? ` (fuera: ${skipped.join(", ")})` : ""}`);
  }
  const items = lists.flatMap((l) => l.items);
  if (dry) {
    const byCat = new Map<string, number>();
    for (const i of items) byCat.set(i.category, (byCat.get(i.category) ?? 0) + 1);
    console.table([...byCat].sort((a, b) => b[1] - a[1]).map(([categoria, articulos]) => ({ categoria, articulos })));
    return;
  }

  const url = process.env.DATABASE_URL ?? "file:./data/shoppink.db";
  await migrate(url);
  const client = createClient({ url, authToken: process.env.DATABASE_AUTH_TOKEN });
  await client.execute("PRAGMA foreign_keys = ON");
  const rows = async (sql: string, args: (string | number)[] = []) => (await client.execute({ sql, args })).rows;
  const run = async (statements: InStatement[]) => {
    for (let i = 0; i < statements.length; i += CHUNK) await client.batch(statements.slice(i, i + CHUNK), "write");
  };

  /* Categorías y marcas que falten */
  await run(
    [...CATEGORIES, ...EXTRA_CATEGORIES].map((c, i) => ({
      sql: "INSERT INTO categories (slug, name, section, sort_order) VALUES (?, ?, ?, ?) ON CONFLICT(slug) DO NOTHING",
      args: [c.slug, c.name, c.section, i],
    })),
  );
  const catId = new Map((await rows("SELECT id, slug FROM categories")).map((r) => [String(r.slug), Number(r.id)]));
  const brands = new Map(items.filter((i) => i.brand).map((i) => [slugify(i.brand!), i.brand!]));
  await run(
    [...brands].map(([slug, name]) => ({
      sql: "INSERT INTO brands (slug, name, sort_order) VALUES (?, ?, 100) ON CONFLICT(slug) DO NOTHING",
      args: [slug, name],
    })),
  );
  const brandId = new Map((await rows("SELECT id, slug FROM brands")).map((r) => [String(r.slug), Number(r.id)]));

  /* Artículos: los nuevos se crean; los que ya están solo actualizan disponibilidad */
  const existing = new Set(
    (await rows("SELECT source, supplier_code FROM products WHERE source IS NOT NULL")).map((r) => key(String(r.source), String(r.supplier_code))),
  );
  const slugs = new Set((await rows("SELECT slug FROM products")).map((r) => String(r.slug)));
  const uniqueSlug = (a: Articulo) => {
    const base = slugify(a.name) || "articulo";
    const withCode = `${base.slice(0, 60)}-${slugify(a.code)}`;
    let slug = slugs.has(base) ? withCode : base;
    for (let n = 2; slugs.has(slug); n++) slug = `${withCode}-${n}`;
    slugs.add(slug);
    return slug;
  };
  const fresh = items.filter((i) => !existing.has(key(i.source, i.code)));
  const known = items.filter((i) => existing.has(key(i.source, i.code)));

  await run(
    fresh.map((a) => ({
      sql: `INSERT INTO products (slug, ref, name, description, category_id, brand_id, price_cents, supply_type, ink_color,
              yield_pages, condition_notes, specs, art_kind, source, supplier_code, on_order)
            VALUES (?, ?, ?, ?, ?, ?, 0, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      args: [
        uniqueSlug(a), a.ref, a.name, a.description, catId.get(a.category)!, a.brand ? brandId.get(slugify(a.brand))! : null,
        a.supplyType, a.inkColor, a.yieldPages, a.conditionNotes, a.specs ? JSON.stringify(a.specs) : null, a.artKind,
        a.source, a.code, a.onOrder ? 1 : 0,
      ],
    })),
  );
  const stamp = "updated_at = datetime('now')";
  await run(
    known.map((a) => ({
      sql: `UPDATE products SET on_order = ?, ${stamp} WHERE source = ? AND supplier_code = ? AND on_order <> ?`,
      args: [a.onOrder ? 1 : 0, a.source, a.code, a.onOrder ? 1 : 0],
    })),
  );
  let gone = 0;
  for (const l of lists) {
    const now = new Set(l.items.map((i) => i.code));
    const missing = (await rows("SELECT id, supplier_code FROM products WHERE source = ? AND on_order = 1", [l.source])).filter(
      (r) => !now.has(String(r.supplier_code)),
    );
    gone += missing.length;
    await run(missing.map((r) => ({ sql: `UPDATE products SET on_order = 0, ${stamp} WHERE id = ?`, args: [Number(r.id)] })));
  }

  /* Fotos: se enlaza la del proveedor si el artículo no tiene ninguna */
  await run(
    items
      .filter((a) => a.image)
      .map((a) => ({
        sql: `INSERT INTO product_images (product_id, storage_key, alt)
              SELECT p.id, ?, p.name FROM products p
              WHERE p.source = ? AND p.supplier_code = ? AND NOT EXISTS (SELECT 1 FROM product_images i WHERE i.product_id = p.id)`,
        args: [a.image!, a.source, a.code],
      })),
  );

  /* Buscador de impresoras: enlaza los consumibles cuyo número de cartucho conocemos */
  let links = 0;
  for (const [group, [brand, re]] of Object.entries(CONSUMABLES)) {
    const hits = fresh.filter((a) => a.supplyType && a.brand === brand && re.test(a.name));
    const [printerBrand, models] = PRINTER_GROUPS[group];
    await run(
      models.map((model) => ({
        sql: "INSERT INTO printers (brand_id, model, slug, search_text) SELECT id, ?, ?, ? FROM brands WHERE slug = ? ON CONFLICT DO NOTHING",
        args: [model, slugify(`${printerBrand} ${model}`), searchable(`${printerBrand} ${model}`), slugify(printerBrand)],
      })),
    );
    await run(
      hits.flatMap((a) =>
        models.map((model) => ({
          sql: `INSERT INTO product_printers (product_id, printer_id)
                SELECT p.id, pr.id FROM products p, printers pr
                WHERE p.source = ? AND p.supplier_code = ? AND pr.slug = ? ON CONFLICT DO NOTHING`,
          args: [a.source, a.code, slugify(`${printerBrand} ${model}`)],
        })),
      ),
    );
    links += hits.length;
  }

  /* Productos inventados del seed: se ocultan, no se borran */
  let demo = 0;
  if (!args.includes("--dejar-demo")) {
    const refs = PRODUCTS.map((p) => p.ref);
    const res = await client.execute({
      sql: `UPDATE products SET hidden = 1, featured = 0 WHERE source IS NULL AND hidden = 0 AND ref IN (${refs.map(() => "?").join(",")})`,
      args: refs,
    });
    demo = res.rowsAffected;
    await client.execute("UPDATE banners SET active = 0 WHERE product_id IN (SELECT id FROM products WHERE hidden = 1)");
  }

  /* Portada: si no hay ningún destacado visible, propone uno de cada una de estas categorías */
  const [{ n: featured }] = await rows("SELECT COUNT(*) AS n FROM products WHERE featured = 1 AND hidden = 0");
  if (Number(featured) === 0) {
    const picks = ["cartuchos-de-tinta", "toner", "impresoras", "portatiles", "portatiles-reacondicionados", "tablets", "smartphones", "sonido"];
    await run(
      picks.map((slug) => ({
        sql: `UPDATE products SET featured = 1 WHERE id = (SELECT MIN(p.id) FROM products p JOIN categories c ON c.id = p.category_id
              WHERE c.slug = ? AND p.hidden = 0 AND p.on_order = 1)`,
        args: [slug],
      })),
    );
  }

  const [{ n: total }] = await rows("SELECT COUNT(*) AS n FROM products WHERE hidden = 0");
  console.log(
    `\nListo: ${fresh.length} artículos nuevos, ${known.length} que ya estaban, ${gone} que ya no trae el proveedor.\n` +
      `${links} consumibles enlazados con su impresora. ${demo} productos de demo ocultados.\n` +
      `En la web se ven ${total} productos.`,
  );
  client.close();
}

main().catch((e) => {
  console.error("No se han podido cargar los artículos:\n", e instanceof Error ? e.message : e);
  process.exit(1);
});

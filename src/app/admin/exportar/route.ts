import { asc, eq } from "drizzle-orm";
import { db, schema as t } from "@/db/client";
import { getAdmin } from "@/lib/admin/auth";
import { toCsv, COLUMNS } from "@/lib/admin/csv";

const euros = (c: number | null) => (c == null ? "" : (c / 100).toFixed(2).replace(".", ","));

/** Descarga el catálogo completo en CSV. */
export async function GET() {
  if (!(await getAdmin())) return new Response("Necesitas entrar en el panel.", { status: 401 });
  const [products, stock, stores, pp] = await Promise.all([
    db
      .select({ p: t.products, cat: t.categories.slug, brand: t.brands.name })
      .from(t.products)
      .innerJoin(t.categories, eq(t.products.categoryId, t.categories.id))
      .leftJoin(t.brands, eq(t.products.brandId, t.brands.id))
      .orderBy(asc(t.products.id)),
    db.select().from(t.stock),
    db.select().from(t.stores),
    db
      .select({ productId: t.productPrinters.productId, model: t.printers.model, brand: t.brands.name })
      .from(t.productPrinters)
      .innerJoin(t.printers, eq(t.productPrinters.printerId, t.printers.id))
      .innerJoin(t.brands, eq(t.printers.brandId, t.brands.id)),
  ]);
  const storeId = (slug: string) => stores.find((s) => s.slug === slug)?.id;
  const stockOf = new Map(stock.map((s) => [`${s.productId}|${s.storeId}`, s.qty]));
  const qty = (pid: number, slug: string) => String(stockOf.get(`${pid}|${storeId(slug)}`) ?? 0);
  const printersOf = new Map<number, string[]>();
  for (const x of pp) printersOf.set(x.productId, [...(printersOf.get(x.productId) ?? []), `${x.brand} ${x.model}`]);
  const rows = products.map(({ p, cat, brand }) => [
    String(p.id),
    p.ref,
    p.name,
    cat,
    brand ?? "",
    euros(p.priceCents),
    euros(p.salePriceCents),
    qty(p.id, "fuengirola"),
    qty(p.id, "marbella"),
    p.supplyType ?? "",
    p.inkColor ?? "",
    p.yieldPages != null ? String(p.yieldPages) : "",
    p.grade ?? "",
    p.batteryHealth != null ? String(p.batteryHealth) : "",
    p.warrantyMonths != null ? String(p.warrantyMonths) : "",
    p.featured ? "sí" : "no",
    p.hidden ? "no" : "sí",
    (printersOf.get(p.id) ?? []).join(" | "),
    p.description ?? "",
  ]);
  const date = new Date().toISOString().slice(0, 10);
  return new Response(toCsv([[...COLUMNS], ...rows]), {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="catalogo-shoppink-${date}.csv"`,
      "Cache-Control": "no-store",
    },
  });
}

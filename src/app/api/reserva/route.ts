import { and, eq, inArray } from "drizzle-orm";
import { db, schema as t } from "@/db/client";

/** Precio y stock actuales de los productos de la cesta: GET /api/reserva?ids=1,2,3 */
export async function GET(request: Request) {
  const ids = (new URL(request.url).searchParams.get("ids") ?? "")
    .split(",")
    .map(Number)
    .filter((n) => Number.isInteger(n) && n > 0)
    .slice(0, 50);
  if (!ids.length) return Response.json({ products: [] });
  const [products, stock] = await Promise.all([
    db
      .select({ id: t.products.id, price: t.products.priceCents, sale: t.products.salePriceCents, onOrder: t.products.onOrder })
      .from(t.products)
      .where(and(inArray(t.products.id, ids), eq(t.products.hidden, false))),
    db
      .select({ productId: t.stock.productId, store: t.stores.slug, qty: t.stock.qty })
      .from(t.stock)
      .innerJoin(t.stores, eq(t.stock.storeId, t.stores.id))
      .where(inArray(t.stock.productId, ids)),
  ]);
  return Response.json(
    {
      products: products.map((p) => ({
        id: p.id,
        onOrder: p.onOrder,
        price: (p.sale != null && p.sale < p.price ? p.sale : p.price) / 100,
        stock: Object.fromEntries(stock.filter((s) => s.productId === p.id).map((s) => [s.store, s.qty])),
      })),
    },
    { headers: { "Cache-Control": "no-store" } },
  );
}

import { and, asc, eq, or } from "drizzle-orm";
import { db, schema as t } from "@/db/client";
import { BannerForm } from "@/components/admin/BannerForm";
import s from "@/components/admin/admin.module.css";

export const metadata = { title: "Banner de portada" };

export default async function Portada() {
  const [banner] = await db.select().from(t.banners).orderBy(asc(t.banners.sortOrder)).limit(1);
  // Con miles de productos el desplegable solo ofrece los destacados y el que ya está puesto
  const products = await db
      .select({ id: t.products.id, name: t.products.name, priceCents: t.products.priceCents, salePriceCents: t.products.salePriceCents })
      .from(t.products)
      .where(or(and(eq(t.products.hidden, false), eq(t.products.featured, true)), eq(t.products.id, banner?.productId ?? 0)))
      .orderBy(asc(t.products.name));
  return (
    <>
      <div className={s.head}>
        <div>
          <h1>Banner de portada</h1>
          <p>El recuadro rosa que sale junto al buscador de impresoras, en la parte de arriba de la portada.</p>
        </div>
      </div>
      <BannerForm banner={banner ?? null} products={products} />
    </>
  );
}

import type { MetadataRoute } from "next";
import { eq } from "drizzle-orm";
import { db, schema as t } from "@/db/client";
import { SHOW_PRICES } from "@/lib/shop";
import { SITE } from "@/lib/site";

// Se regenera cada hora con los productos del panel
export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [products, printers] = await Promise.all([
    db.select({ slug: t.products.slug, updatedAt: t.products.updatedAt }).from(t.products).where(eq(t.products.hidden, false)),
    db.select({ slug: t.printers.slug }).from(t.printers),
  ]);
  const pages = [
    "",
    "/tinta-y-toner",
    "/informatica",
    "/otros-productos",
    "/reacondicionados",
    ...(SHOW_PRICES ? ["/ofertas"] : []),
    "/alquiler-fotocopiadoras",
    "/nosotros",
    "/contacto",
    "/recogida-pago-y-garantia",
    "/aviso-legal",
    "/privacidad",
    "/cookies",
  ];
  return [
    ...pages.map((p) => ({ url: `${SITE.url}${p}`, changeFrequency: "weekly" as const, priority: p === "" ? 1 : 0.7 })),
    ...products.map((p) => ({ url: `${SITE.url}/producto/${p.slug}`, lastModified: p.updatedAt ?? undefined, priority: 0.6 })),
    ...printers.map((p) => ({ url: `${SITE.url}/impresora/${p.slug}`, priority: 0.5 })),
  ];
}

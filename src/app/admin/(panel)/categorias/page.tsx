import { listBrands, listCategories, usageCounts } from "@/lib/admin/queries";
import { CategoryManager, BrandManager } from "@/components/admin/Taxonomy";
import s from "@/components/admin/admin.module.css";

export const metadata = { title: "Categorías y marcas" };

export default async function Categorias() {
  const [cats, brands, use] = await Promise.all([listCategories(), listBrands(), usageCounts()]);
  return (
    <>
      <div className={s.head}>
        <div>
          <h1>Categorías y marcas</h1>
          <p>Las categorías ordenan el catálogo dentro de cada apartado. Las marcas de impresora salen en los filtros de tinta y tóner.</p>
        </div>
      </div>
      <div className={s.grid2}>
        <CategoryManager items={cats.map((c) => ({ ...c, count: use.cat.get(c.id) ?? 0 }))} />
        <BrandManager items={brands.map((b) => ({ ...b, count: use.brand.get(b.id) ?? 0, printers: use.printerBrand.get(b.id) ?? 0 }))} />
      </div>
    </>
  );
}

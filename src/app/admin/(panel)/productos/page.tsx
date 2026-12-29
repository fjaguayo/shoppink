import { adminProducts, listCategories } from "@/lib/admin/queries";
import { ButtonLink } from "@/components/ui/ui";
import { ProductTable } from "@/components/admin/ProductTable";
import { imageUrl } from "@/lib/storage";
import { SHOW_PRICES } from "@/lib/shop";
import s from "@/components/admin/admin.module.css";

export const metadata = { title: "Productos" };

const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v)?.trim() ?? "";

export default async function ProductosPage({ searchParams }: PageProps<"/admin/productos">) {
  const sp = await searchParams;
  const filter = { q: one(sp.q).slice(0, 80), cat: one(sp.cat), view: one(sp.ver) };
  const [{ products, stores, total, page, pages }, cats] = await Promise.all([
    adminProducts({ ...filter, page: Number(one(sp.pagina)) || 1 }),
    listCategories(),
  ]);
  const rows = products.map((p) => ({ ...p, image: p.image ? imageUrl(p.image) : null }));
  return (
    <>
      <div className={s.head}>
        <div>
          <h1>Productos</h1>
          <p>Cambia {SHOW_PRICES ? "el precio o el stock" : "el stock"} directamente en la tabla: se guarda solo al salir de la casilla.</p>
        </div>
        <div className={s.actions}>
          <ButtonLink href="/admin/importar" variant="secondary" icon="refresh">
            Importar / exportar
          </ButtonLink>
          <ButtonLink href="/admin/productos/nuevo" icon="plus">
            Nuevo producto
          </ButtonLink>
        </div>
      </div>
      <ProductTable
        key={JSON.stringify(filter)}
        rows={rows}
        stores={stores}
        categories={cats.map((c) => ({ id: c.id, name: c.name, section: c.section }))}
        filter={filter}
        total={total}
        page={page}
        pages={pages}
      />
    </>
  );
}

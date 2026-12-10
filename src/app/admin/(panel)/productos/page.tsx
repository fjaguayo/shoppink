import { adminProducts, listCategories } from "@/lib/admin/queries";
import { ButtonLink } from "@/components/ui/ui";
import { ProductTable } from "@/components/admin/ProductTable";
import { storage } from "@/lib/storage";
import s from "@/components/admin/admin.module.css";

export const metadata = { title: "Productos" };

export default async function ProductosPage({ searchParams }: PageProps<"/admin/productos">) {
  const sp = await searchParams;
  const [{ products, stores }, cats] = await Promise.all([adminProducts(), listCategories()]);
  const rows = products.map((p) => ({ ...p, image: p.image ? storage().url(p.image) : null }));
  return (
    <>
      <div className={s.head}>
        <div>
          <h1>Productos</h1>
          <p>Cambia el precio o el stock directamente en la tabla: se guarda solo al salir de la casilla.</p>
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
        rows={rows}
        stores={stores}
        categories={cats.map((c) => ({ id: c.id, name: c.name, section: c.section }))}
        initialView={typeof sp.ver === "string" ? sp.ver : ""}
      />
    </>
  );
}

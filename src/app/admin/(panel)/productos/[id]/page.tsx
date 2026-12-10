import { notFound } from "next/navigation";
import Link from "next/link";
import { getAdminProduct, listBrands, listCategories, listStores } from "@/lib/admin/queries";
import { storage } from "@/lib/storage";
import { ProductForm } from "@/components/admin/ProductForm";
import { Notice } from "@/components/ui/ui";
import { Icon } from "@/components/ui/Icon";
import s from "@/components/admin/admin.module.css";

export const metadata = { title: "Editar producto" };

export default async function EditProduct({ params, searchParams }: PageProps<"/admin/productos/[id]">) {
  const id = Number((await params).id);
  const sp = await searchParams;
  const [p, cats, brands, stores] = await Promise.all([getAdminProduct(id), listCategories(), listBrands(), listStores()]);
  if (!p) notFound();
  return (
    <>
      <Link href="/admin/productos" className={s.back}>
        <Icon name="arrow" size={14} className={s.flip} /> Productos
      </Link>
      <div className={s.head}>
        <div>
          <h1>{p.name}</h1>
          <p>
            Ref. {p.ref} ·{" "}
            {p.hidden ? (
              "Oculto: no se ve en la web"
            ) : (
              <a href={`/producto/${p.slug}`} target="_blank" rel="noreferrer">
                Ver en la web
              </a>
            )}
          </p>
        </div>
      </div>
      {sp.copia && (
        <div style={{ marginBottom: "1rem" }}>
          <Notice tone="info" title="Copia creada">
            Está oculta hasta que la revises. Cambia el nombre y la referencia, y marca «Visible en la web» cuando esté lista.
          </Notice>
        </div>
      )}
      {sp.creado && (
        <div style={{ marginBottom: "1rem" }}>
          <Notice tone="ok" title="Producto creado">
            Ahora puedes añadirle fotos.
          </Notice>
        </div>
      )}
      <ProductForm
        product={{ ...p, images: p.images.map((i) => ({ id: i.id, url: storage().url(i.storageKey) })) }}
        categories={cats}
        brands={brands}
        stores={stores.map((st) => ({ id: st.id, name: st.name }))}
      />
    </>
  );
}

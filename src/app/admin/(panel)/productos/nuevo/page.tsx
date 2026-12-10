import Link from "next/link";
import { listBrands, listCategories, listStores } from "@/lib/admin/queries";
import { ProductForm } from "@/components/admin/ProductForm";
import { Icon } from "@/components/ui/Icon";
import s from "@/components/admin/admin.module.css";

export const metadata = { title: "Nuevo producto" };

export default async function NewProduct() {
  const [cats, brands, stores] = await Promise.all([listCategories(), listBrands(), listStores()]);
  return (
    <>
      <Link href="/admin/productos" className={s.back}>
        <Icon name="arrow" size={14} className={s.flip} /> Productos
      </Link>
      <div className={s.head}>
        <div>
          <h1>Nuevo producto</h1>
          <p>Rellena lo básico y guarda. Las fotos se añaden después.</p>
        </div>
      </div>
      <ProductForm categories={cats} brands={brands} stores={stores.map((st) => ({ id: st.id, name: st.name }))} />
    </>
  );
}

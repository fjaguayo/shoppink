import { listStores } from "@/lib/admin/queries";
import { StoreForm } from "@/components/admin/StoreForm";
import s from "@/components/admin/admin.module.css";

export const metadata = { title: "Tiendas y horarios" };

export default async function Tiendas() {
  const stores = await listStores();
  return (
    <>
      <div className={s.head}>
        <div>
          <h1>Tiendas y horarios</h1>
          <p>Lo que cambies aquí se ve en la cabecera, el pie, la página de contacto y la reserva.</p>
        </div>
      </div>
      <div style={{ display: "grid", gap: "1.5rem" }}>
        {stores.map((st) => (
          <StoreForm key={st.id} store={st} />
        ))}
      </div>
    </>
  );
}

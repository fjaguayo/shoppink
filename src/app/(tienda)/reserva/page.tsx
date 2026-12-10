import { getStores } from "@/lib/catalog";
import { pageMeta, telHref } from "@/lib/site";
import { ReservationView } from "@/components/cart/ReservationView";

export const metadata = pageMeta({ title: "Tu reserva", path: "/reserva", noindex: true });

export default async function ReservaPage() {
  const stores = await getStores();
  return (
    <ReservationView
      stores={stores.map((s) => ({
        slug: s.slug,
        name: s.name,
        address: `${s.address}, ${s.city}`,
        hours: s.hours.split("\n")[0],
        phone: s.phone,
        tel: telHref(s.phone),
        whatsapp: s.whatsapp ? telHref(s.whatsapp).replace("+", "") : null,
      }))}
    />
  );
}

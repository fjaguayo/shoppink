import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { CartToast } from "@/components/cart/CartUi";
import { CookieBanner } from "@/components/layout/CookieBanner";
import { CONSENT_COOKIE } from "@/lib/consent";
import { connection } from "next/server";
import { Suspense } from "react";
import { cookies } from "next/headers";
import { getStores } from "@/lib/catalog";

export default async function TiendaLayout({ children }: LayoutProps<"/">) {
  // Precios, stock y avisos cambian desde el panel: siempre se sirven al momento
  await connection();
  const stores = await getStores();
  const c = (await cookies()).get(CONSENT_COOKIE)?.value;
  const consent = c === "accepted" || c === "rejected" ? c : null;
  const today = new Date().toISOString().slice(0, 10);
  const notices = stores
    .filter((s) => s.notice && (!s.noticeUntil || s.noticeUntil >= today))
    .map((s) => ({ store: s.name, text: s.notice! }));
  return (
    <>
      <Header notices={notices} />
      {children}
      <Suspense>
        <Footer stores={stores} />
      </Suspense>
      <CartToast />
      <CookieBanner initial={consent} />
    </>
  );
}

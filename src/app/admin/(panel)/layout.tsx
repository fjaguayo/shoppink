import type { Metadata } from "next";
import { connection } from "next/server";
import { requireAdmin } from "@/lib/admin/auth";
import { countNewRequests } from "@/lib/admin/queries";
import { AdminNav } from "@/components/admin/AdminNav";
import { AdminToast } from "@/components/admin/AdminToast";
import s from "@/components/admin/admin.module.css";

export const metadata: Metadata = {
  title: { default: "Panel", template: "%s · Panel ShoppInk" },
  robots: { index: false, follow: false },
};

export default async function PanelLayout({ children }: LayoutProps<"/admin">) {
  await connection();
  const admin = await requireAdmin();
  const pending = await countNewRequests();
  return (
    <div className={s.shell}>
      <a className="skip-link" href="#contenido">
        Saltar al contenido
      </a>
      <AdminNav name={admin.name} pending={pending} />
      <main id="contenido" className={s.main}>
        {children}
      </main>
      <AdminToast />
    </div>
  );
}

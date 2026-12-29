import { CatalogView, type CatalogConfig } from "@/components/catalog/CatalogView";
import { parseParams } from "@/components/catalog/filters";
import { pageMeta } from "@/lib/site";

const CONFIG: CatalogConfig = {
  path: "/informatica",
  title: "Informática",
  intro: "Portátiles, ordenadores de sobremesa, componentes, periféricos e impresoras y mucho más. Resérvalo en la web y recógelo en tienda.",
  section: "informatica",
  facets: ["cat", "marca"],
};

export const metadata = pageMeta({
  title: CONFIG.title,
  description: "Portátiles, sobremesa, componentes, periféricos e impresoras con recogida en tienda en Fuengirola y Marbella.",
  path: CONFIG.path,
});

export default async function Page({ searchParams }: PageProps<"/informatica">) {
  return <CatalogView config={CONFIG} params={parseParams(await searchParams)} />;
}

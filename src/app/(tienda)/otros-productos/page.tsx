import { CatalogView, type CatalogConfig } from "@/components/catalog/CatalogView";
import { parseParams } from "@/components/catalog/filters";
import { pageMeta } from "@/lib/site";

const CONFIG: CatalogConfig = {
  path: "/otros-productos",
  title: "Otros productos",
  intro: "Smartphones, tablets, consolas, electrónica y pequeño electrodoméstico para casa.",
  section: "otros-productos",
  facets: ["cat", "marca"],
};

export const metadata = pageMeta({
  title: CONFIG.title,
  description: "Smartphones, tablets, consolas, electrónica y hogar con recogida en tienda en Fuengirola y Marbella.",
  path: CONFIG.path,
});

export default async function Page({ searchParams }: PageProps<"/otros-productos">) {
  return <CatalogView config={CONFIG} params={parseParams(await searchParams)} />;
}

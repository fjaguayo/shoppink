import { CatalogView, type CatalogConfig } from "@/components/catalog/CatalogView";
import { parseParams } from "@/components/catalog/filters";
import { pageMeta } from "@/lib/site";

const CONFIG: CatalogConfig = {
  path: "/ofertas",
  title: "Ofertas",
  intro: "Todo lo que tiene ahora el precio rebajado. Las ofertas duran hasta fin de existencias.",
  onlyOffers: true,
  facets: ["cat", "marca"],
};

export const metadata = pageMeta({
  title: CONFIG.title,
  description: "Ofertas en cartuchos, tóner, informática y electrónica en Tintas & Tóner ShoppInk.",
  path: CONFIG.path,
});

export default async function Page({ searchParams }: PageProps<"/ofertas">) {
  return <CatalogView config={CONFIG} params={parseParams(await searchParams)} />;
}

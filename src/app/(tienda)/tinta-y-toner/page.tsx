import { CatalogView, type CatalogConfig } from "@/components/catalog/CatalogView";
import { parseParams } from "@/components/catalog/filters";
import { pageMeta } from "@/lib/site";

const CONFIG: CatalogConfig = {
  path: "/tinta-y-toner",
  title: "Tinta y tóner",
  intro: "Cartuchos y tóner originales y compatibles para HP, Canon, Epson, Brother, Samsung y Lexmark. Filtra por tu impresora y verás solo lo que le sirve, con el stock de cada tienda.",
  section: "tinta-y-toner",
  facets: ["impresora", "cat", "tipo", "marca", "color"],
};

export const metadata = pageMeta({
  title: CONFIG.title,
  description: "Cartuchos de tinta y tóner originales y compatibles con precio y stock por tienda en Fuengirola y Marbella.",
  path: CONFIG.path,
});

export default async function Page({ searchParams }: PageProps<"/tinta-y-toner">) {
  return <CatalogView config={CONFIG} params={parseParams(await searchParams)} />;
}

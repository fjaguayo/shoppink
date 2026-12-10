import { CatalogView, type CatalogConfig } from "@/components/catalog/CatalogView";
import { parseParams } from "@/components/catalog/filters";
import { pageMeta } from "@/lib/site";

const CONFIG: CatalogConfig = {
  path: "/reacondicionados",
  title: "Reacondicionados",
  intro: "Equipos revisados y con garantía. El grado indica el estado exterior: A como nuevo, B con marcas leves y C con marcas visibles. Por dentro, todos funcionan igual.",
  section: "reacondicionados",
  facets: ["grado", "cat", "marca"],
};

export const metadata = pageMeta({
  title: CONFIG.title,
  description: "Portátiles, ordenadores y móviles reacondicionados con grado A, B o C, garantía y estado de batería a la vista.",
  path: CONFIG.path,
});

export default async function Page({ searchParams }: PageProps<"/reacondicionados">) {
  return <CatalogView config={CONFIG} params={parseParams(await searchParams)} />;
}

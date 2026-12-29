import { CatalogView, type CatalogConfig } from "@/components/catalog/CatalogView";
import { parseParams } from "@/components/catalog/filters";
import { pageMeta } from "@/lib/site";

const CONFIG: CatalogConfig = {
  path: "/reacondicionados",
  title: "Reacondicionados",
  intro: "Equipos revisados y con garantía. Resérvalos en la web y recógelos en tienda. Si quieres saber cómo está uno por fuera, pregúntanos.",
  section: "reacondicionados",
  facets: ["grado", "cat", "marca"],
};

export const metadata = pageMeta({
  title: CONFIG.title,
  description: "Portátiles, ordenadores y móviles reacondicionados revisados y con garantía, para recoger en Fuengirola y Marbella.",
  path: CONFIG.path,
});

export default async function Page({ searchParams }: PageProps<"/reacondicionados">) {
  return <CatalogView config={CONFIG} params={parseParams(await searchParams)} />;
}

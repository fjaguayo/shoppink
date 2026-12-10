import Link from "next/link";
import { JsonLd } from "../seo/JsonLd";
import { breadcrumbLd } from "@/lib/site";
import s from "./Breadcrumbs.module.css";

/** Migas de pan visibles + datos estructurados BreadcrumbList. */
export function Breadcrumbs({ items }: { items: { name: string; path: string }[] }) {
  return (
    <>
      <nav aria-label="Estás en" className={s.crumbs}>
        <ol>
          {items.map((it, i) =>
            i === items.length - 1 ? (
              <li key={it.path} aria-current="page">
                {it.name}
              </li>
            ) : (
              <li key={it.path}>
                <Link href={it.path}>{it.name}</Link>
              </li>
            ),
          )}
        </ol>
      </nav>
      <JsonLd data={breadcrumbLd(items)} />
    </>
  );
}

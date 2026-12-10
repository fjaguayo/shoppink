import Link from "next/link";
import { ButtonLink } from "@/components/ui/ui";
import s from "@/components/content/Content.module.css";

export default function NotFound() {
  return (
    <main id="contenido" className={`wrap ${s.page}`}>
      <header className={s.hero}>
        <h1>Esta página no existe</h1>
        <p className={s.lead}>
          Puede que el producto ya no esté a la venta o que el enlace esté mal escrito. Prueba a buscarlo o vuelve a la
          portada.
        </p>
      </header>
      <form action="/buscar" role="search" aria-label="Buscar en la tienda tras el error" style={{ display: "flex", gap: "0.5rem", maxWidth: "32rem" }}>
        <label htmlFor="q-404" className="sr-only">
          Buscar
        </label>
        <input
          id="q-404"
          name="q"
          type="search"
          placeholder="Producto o impresora"
          style={{ flex: 1, minHeight: 48, padding: "0 1rem", border: "1.5px solid var(--line-strong)", borderRadius: "var(--r)" }}
        />
        <button type="submit" style={{ minHeight: 48, padding: "0 1.2rem", border: 0, borderRadius: "var(--r)", background: "var(--brand)", color: "#fff", fontWeight: 800 }}>
          Buscar
        </button>
      </form>
      <div style={{ display: "flex", gap: "0.5rem", flexWrap: "wrap" }}>
        <ButtonLink href="/" variant="secondary">
          Ir a la portada
        </ButtonLink>
        <Link href="/contacto" style={{ alignSelf: "center", color: "var(--info)", fontWeight: 700 }}>
          Llamar a la tienda
        </Link>
      </div>
    </main>
  );
}

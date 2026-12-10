import { Breadcrumbs } from "../ui/Breadcrumbs";
import { Notice } from "../ui/ui";
import s from "./Content.module.css";

/** Página de texto legal. Los textos son de plantilla y llevan un aviso hasta que se revisen. */
export function LegalPage({ title, path, updated, children }: { title: string; path: string; updated?: string; children: React.ReactNode }) {
  return (
    <main id="contenido" className={`wrap ${s.page}`}>
      <Breadcrumbs items={[{ name: "Inicio", path: "/" }, { name: title, path }]} />
      <header className={s.hero}>
        <h1>{title}</h1>
        {updated && <p className={s.lead}>Última actualización: {updated}</p>}
      </header>
      <Notice tone="warn" title="Texto de plantilla pendiente de revisar">
        Este texto es un modelo orientativo. Debe revisarlo un profesional y completar los datos marcados en amarillo antes
        de publicar la web.
      </Notice>
      <div className={s.prose}>{children}</div>
    </main>
  );
}

/** Dato pendiente de completar, resaltado. */
export function P({ children }: { children: React.ReactNode }) {
  return <span className={s.pending}>[{children}]</span>;
}

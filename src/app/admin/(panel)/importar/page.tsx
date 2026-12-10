import { ImportTool } from "@/components/admin/ImportTool";
import { ButtonLink } from "@/components/ui/ui";
import s from "@/components/admin/admin.module.css";

export const metadata = { title: "Importar y exportar" };

export default function Importar() {
  return (
    <>
      <div className={s.head}>
        <div>
          <h1>Importar y exportar el catálogo</h1>
          <p>Para cambiar muchos precios o stocks de golpe con Excel.</p>
        </div>
      </div>
      <div className={s.grid2}>
        <ImportTool />
        <section className={s.panel} aria-labelledby="exp">
          <h2 id="exp">Exportar</h2>
          <p className={s.muted} style={{ marginBottom: "1rem" }}>
            Descarga todos los productos en un archivo que se abre con Excel. Las fotos no van en el archivo.
          </p>
          <ButtonLink href="/admin/exportar" variant="dark" icon="arrow">
            Descargar catálogo (CSV)
          </ButtonLink>
          <h2 style={{ marginTop: "2rem" }}>Cómo hacerlo</h2>
          <ol className={s.steps}>
            <li>Descarga el catálogo.</li>
            <li>Ábrelo con Excel y cambia lo que necesites: precios, ofertas, stock…</li>
            <li>
              Guárdalo como <b>CSV (delimitado por punto y coma)</b>.
            </li>
            <li>Súbelo aquí al lado. Antes de cambiar nada te enseño qué va a cambiar.</li>
          </ol>
          <p className={s.muted}>
            Los productos se reconocen por la columna <b>id</b> o, si no la hay, por la <b>referencia</b>. Una fila con una referencia nueva crea un producto. Los productos
            que no estén en el archivo no se tocan.
          </p>
        </section>
      </div>
    </>
  );
}

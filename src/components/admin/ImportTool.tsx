"use client";

import { useState, useTransition } from "react";
import { previewImport, applyImport, type ImportReport } from "@/lib/admin/import";
import { Button, Notice } from "@/components/ui/ui";
import { Icon } from "@/components/ui/Icon";
import { toast } from "./AdminToast";
import a from "./admin.module.css";
import p from "./productForm.module.css";
import s from "./import.module.css";

export function ImportTool() {
  const [file, setFile] = useState<{ name: string; text: string } | null>(null);
  const [report, setReport] = useState<ImportReport | null>(null);
  const [over, setOver] = useState(false);
  const [busy, start] = useTransition();

  const load = async (f?: File) => {
    if (!f) return;
    if (!/\.(csv|txt)$/i.test(f.name)) return toast("Tiene que ser un archivo .csv. En Excel: Guardar como → CSV.", "err");
    if (f.size > 5 * 1024 * 1024) return toast("El archivo es demasiado grande (más de 5 MB).", "err");
    let text = await f.text();
    // Excel antiguo guarda en Windows-1252: si hay caracteres rotos, se relee
    if (text.includes("�")) text = new TextDecoder("windows-1252").decode(await f.arrayBuffer());
    setFile({ name: f.name, text });
    start(async () => setReport(await previewImport(text)));
  };

  const lineErrors = report?.errors.filter((e) => e.line > 1) ?? [];
  const notes = report?.errors.filter((e) => e.line === 1) ?? [];

  return (
    <section className={a.panel} aria-labelledby="imp">
      <h2 id="imp">Importar</h2>
      {!report?.applied && (
        <div
          className={`${p.drop} ${over ? p.dropOver : ""}`}
          onDragOver={(e) => {
            e.preventDefault();
            setOver(true);
          }}
          onDragLeave={() => setOver(false)}
          onDrop={(e) => {
            e.preventDefault();
            setOver(false);
            load(e.dataTransfer.files[0]);
          }}
        >
          <Icon name="refresh" size={24} />
          <p>
            <b>{file ? file.name : "Arrastra aquí el archivo CSV"}</b>
            <br />
            <label className={s.pick}>
              {file ? "Elegir otro archivo" : "o elígelo del ordenador"}
              <input type="file" accept=".csv,text/csv" className="sr-only" onChange={(e) => load(e.target.files?.[0])} />
            </label>
          </p>
        </div>
      )}

      {busy && <p className={s.status}>Leyendo el archivo…</p>}

      {report && !busy && (
        <div className={s.result}>
          <Notice tone={!report.ok ? "err" : report.applied ? "ok" : report.creates + report.updates ? "info" : "warn"} title={report.applied ? "Importación terminada" : !report.ok ? "No se puede importar" : report.creates + report.updates ? "Revisa antes de aplicar" : "Sin cambios"}>
            {report.message}
            {report.ok && report.unchanged > 0 && (report.creates + report.updates > 0 || report.applied) && ` ${report.unchanged} ${report.unchanged === 1 ? "fila no cambia" : "filas no cambian"} nada.`}
          </Notice>
          {notes.map((n) => (
            <p key={n.text} className={s.status}>
              {n.text}
            </p>
          ))}
          {lineErrors.length > 0 && (
            <div className={s.errors}>
              <h3>
                {lineErrors.length === 1
                  ? `1 fila tiene errores y no se ${report.applied ? "ha importado" : "importará"}`
                  : `${lineErrors.length} filas tienen errores y no se ${report.applied ? "han importado" : "importarán"}`}
              </h3>
              <ul>
                {lineErrors.slice(0, 30).map((e) => (
                  <li key={`${e.line}-${e.text}`}>
                    <b>Fila {e.line}</b> · {e.text}
                  </li>
                ))}
              </ul>
            </div>
          )}
          {report.preview.length > 0 && (
            <div className={s.changes}>
              <h3>{report.applied ? "Cambios hechos" : "Cambios que se van a hacer"}</h3>
              <ul>
                {report.preview.slice(0, 60).map((c) => (
                  <li key={c.line}>
                    <span className={c.action === "crear" ? s.new : s.upd}>{c.action === "crear" ? "Nuevo" : "Cambia"}</span>
                    <span>
                      <b>{c.name}</b>
                      {c.changes.length > 0 && <span className={s.what}>{c.changes.join(" · ")}</span>}
                    </span>
                  </li>
                ))}
                {report.preview.length > 60 && <li>… y {report.preview.length - 60} más.</li>}
              </ul>
            </div>
          )}
          <div className={s.btns}>
            {!report.applied && report.ok && report.creates + report.updates > 0 && (
              <Button
                type="button"
                icon="check"
                disabled={busy}
                onClick={() =>
                  start(async () => {
                    const r = await applyImport(file!.text);
                    setReport(r);
                    toast(r.message, r.ok ? "ok" : "err");
                  })
                }
              >
                Aplicar {report.creates + report.updates} cambios
              </Button>
            )}
            <Button
              type="button"
              variant="secondary"
              onClick={() => {
                setFile(null);
                setReport(null);
              }}
            >
              {report.applied ? "Importar otro archivo" : "Cancelar"}
            </Button>
          </div>
        </div>
      )}
    </section>
  );
}

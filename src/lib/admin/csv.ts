/* CSV pensado para abrirse en Excel en español: separador «;», coma decimal y BOM UTF-8. */

export const COLUMNS = [
  "id",
  "referencia",
  "nombre",
  "categoria",
  "marca",
  "precio",
  "precio_oferta",
  "stock_fuengirola",
  "stock_marbella",
  "tipo",
  "color",
  "rendimiento_paginas",
  "grado",
  "bateria",
  "garantia_meses",
  "destacado",
  "visible",
  "impresoras",
  "descripcion",
] as const;
export type Col = (typeof COLUMNS)[number];

export function toCsv(rows: string[][]) {
  const esc = (v: string) => (/[;"\n\r]/.test(v) ? `"${v.replace(/"/g, '""')}"` : v);
  return "﻿" + rows.map((r) => r.map(esc).join(";")).join("\r\n") + "\r\n";
}

/** Lee CSV con «;» o «,» (lo detecta en la cabecera) y comillas. */
export function parseCsv(text: string): string[][] {
  text = text.replace(/^﻿/, "");
  const firstLine = text.slice(0, text.search(/\r?\n/) >>> 0 || text.length);
  const sep = (firstLine.match(/;/g)?.length ?? 0) >= (firstLine.match(/,/g)?.length ?? 0) ? ";" : ",";
  const rows: string[][] = [];
  let row: string[] = [];
  let cell = "";
  let q = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (q) {
      if (c === '"' && text[i + 1] === '"') {
        cell += '"';
        i++;
      } else if (c === '"') q = false;
      else cell += c;
    } else if (c === '"') q = true;
    else if (c === sep) {
      row.push(cell);
      cell = "";
    } else if (c === "\n" || c === "\r") {
      if (c === "\r" && text[i + 1] === "\n") i++;
      row.push(cell);
      rows.push(row);
      row = [];
      cell = "";
    } else cell += c;
  }
  if (cell || row.length) {
    row.push(cell);
    rows.push(row);
  }
  return rows.filter((r) => r.some((c) => c.trim()));
}

export const yes = (v: string) => /^(s[ií]|si|1|x|true|verdadero)$/i.test(v.trim());

/** Minúsculas, sin acentos, solo letras y números separados por un espacio. */
export function normalize(text: string): string {
  return text
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

/** "Cartucho HP 305XL Negro" → "cartucho-hp-305xl-negro" */
export function slugify(text: string): string {
  return normalize(text.replace(/["'´`]/g, "")).replace(/ /g, "-").slice(0, 90);
}

/** Texto para buscar modelos: con espacios y también todo junto ("deskjet 2720e deskjet2720e"). */
export function searchable(text: string): string {
  const base = normalize(text);
  return `${base} ${base.replace(/ /g, "")}`;
}

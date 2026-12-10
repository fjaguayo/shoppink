/* Validación de formularios públicos: mensajes claros, sin jerga. */

export type FormState = {
  ok: boolean;
  /** Mensaje general (arriba del formulario) */
  message?: string;
  /** Errores por campo */
  errors?: Record<string, string>;
  /** Valores enviados, para no perderlos si hay un error */
  values?: Record<string, string>;
  /** Referencia de la solicitud creada */
  ref?: string;
};

export const initialState: FormState = { ok: false };

export function text(fd: FormData, key: string, max = 500) {
  const v = fd.get(key);
  return typeof v === "string" ? v.trim().slice(0, max) : "";
}

export function checkName(v: string) {
  if (!v) return "Escribe tu nombre para saber por quién preguntar.";
  if (v.length < 2) return "El nombre parece demasiado corto.";
}

/** Teléfono español o internacional; se guarda tal cual lo escribe la persona. */
export function checkPhone(v: string, required: boolean) {
  if (!v) return required ? "Déjanos un teléfono para avisarte." : undefined;
  const digits = v.replace(/[^\d]/g, "").replace(/^0034|^34(?=\d{9}$)/, "");
  if (digits.length < 9 || digits.length > 15) return "Revisa el teléfono: debe tener 9 cifras, por ejemplo 600 11 22 33.";
}

export function checkEmail(v: string, required: boolean) {
  if (!v) return required ? "Escribe tu correo electrónico." : undefined;
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v)) return "Revisa el correo: debería ser algo como nombre@correo.com.";
}

export function checkPrivacy(fd: FormData) {
  if (fd.get("privacidad") !== "on") return "Marca la casilla de privacidad para que podamos guardar tus datos y contestarte.";
}

export function refCode(id: number, kind: string) {
  const prefix = { reserva: "R", consulta: "C", contacto: "M", fotocopiadora: "F" }[kind] ?? "S";
  return `${prefix}-${String(id).padStart(5, "0")}`;
}

export function clean(errors: Record<string, string | undefined>) {
  return Object.fromEntries(Object.entries(errors).filter(([, v]) => v)) as Record<string, string>;
}

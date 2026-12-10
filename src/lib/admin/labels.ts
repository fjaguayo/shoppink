export const KIND_LABEL = { reserva: "Reserva", consulta: "Consulta", contacto: "Contacto", fotocopiadora: "Fotocopiadora" } as const;
export const STATUS_LABEL = { nueva: "Nueva", "en-curso": "En curso", lista: "Lista para recoger", cerrada: "Cerrada" } as const;
export const PREF_LABEL = { telefono: "Llamada", whatsapp: "WhatsApp", email: "Correo" } as const;
export const SECTION_LABEL = {
  "tinta-y-toner": "Tinta y tóner",
  informatica: "Informática",
  "otros-productos": "Otros productos",
  reacondicionados: "Reacondicionados",
} as const;

const dtf = new Intl.DateTimeFormat("es-ES", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit", timeZone: "Europe/Madrid" });
/** Las fechas se guardan en UTC ("2026-12-10 09:15:00"). */
export const fmtDate = (s: string) => dtf.format(new Date(s.includes("T") ? s : s.replace(" ", "T") + "Z"));
export const eurCents = (c: number) => new Intl.NumberFormat("es-ES", { style: "currency", currency: "EUR" }).format(c / 100);

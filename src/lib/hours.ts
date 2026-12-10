/* "Abierto ahora" a partir del horario estructurado, en hora de Madrid. */
type Spec = { days: string[]; opens: string; closes: string }[];
const DAYS = ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"];
const NAMES = ["domingo", "lunes", "martes", "miércoles", "jueves", "viernes", "sábado"];

function madridNow(now = new Date()) {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Europe/Madrid",
    weekday: "short",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).formatToParts(now);
  const get = (t: string) => parts.find((p) => p.type === t)?.value ?? "";
  const day = DAYS.indexOf(get("weekday").slice(0, 2));
  return { day, minutes: Number(get("hour")) * 60 + Number(get("minute")) };
}
const toMin = (hhmm: string) => {
  const [h, m] = hhmm.split(":").map(Number);
  return h * 60 + m;
};
const fmt = (hhmm: string) => hhmm.replace(/^0/, "");

export function openStatus(spec: Spec | null | undefined, now?: Date): { open: boolean; text: string } | null {
  if (!spec?.length) return null;
  const { day, minutes } = madridNow(now);
  const today = spec.filter((s) => s.days.includes(DAYS[day]));
  const current = today.find((s) => minutes >= toMin(s.opens) && minutes < toMin(s.closes));
  if (current) return { open: true, text: `Abierto ahora · cierra a las ${fmt(current.closes)}` };
  const laterToday = today.filter((s) => toMin(s.opens) > minutes).sort((a, b) => toMin(a.opens) - toMin(b.opens))[0];
  if (laterToday) return { open: false, text: `Cerrado · abre hoy a las ${fmt(laterToday.opens)}` };
  for (let i = 1; i <= 7; i++) {
    const d = (day + i) % 7;
    const next = spec.filter((s) => s.days.includes(DAYS[d])).sort((a, b) => toMin(a.opens) - toMin(b.opens))[0];
    if (next) return { open: false, text: `Cerrado · abre ${i === 1 ? "mañana" : `el ${NAMES[d]}`} a las ${fmt(next.opens)}` };
  }
  return { open: false, text: "Cerrado" };
}

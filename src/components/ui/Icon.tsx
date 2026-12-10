/*
  Iconos de trazo propio (1.75 px, terminaciones rectas, como dibujados
  con rotulador técnico). Sin emojis, sin librería externa.
*/
const PATHS = {
  search: "M10.5 17a6.5 6.5 0 1 0 0-13 6.5 6.5 0 0 0 0 13ZM15.3 15.3 21 21",
  phone:
    "M6.6 3H9l1.4 4.2-2 1.4a11 11 0 0 0 6 6l1.4-2L20 14v2.4A2.6 2.6 0 0 1 17.4 19 14.4 14.4 0 0 1 4 5.6 2.6 2.6 0 0 1 6.6 3Z",
  pin: "M12 21s-6.5-6.1-6.5-11A6.5 6.5 0 0 1 18.5 10c0 4.9-6.5 11-6.5 11Zm0-8.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5Z",
  clock: "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18Zm0-13.5V12l3 2",
  bag: "M5 8h14l-1 13H6L5 8Zm4 0V6a3 3 0 0 1 6 0v2",
  check: "M4.5 12.5 9.5 17.5 19.5 6.5",
  close: "M6 6l12 12M18 6 6 18",
  arrow: "M4 12h15M13 6l6 6-6 6",
  store: "M3 9.5 4.5 4h15L21 9.5M3 9.5h18M3 9.5V20h18V9.5M9 20v-6h6v6",
  shield: "M12 3 4.5 6v5.5c0 4.6 3.2 8.2 7.5 9.5 4.3-1.3 7.5-4.9 7.5-9.5V6L12 3Zm-3.5 9 2.5 2.5 4.5-5",
  card: "M3 6h18v12H3V6Zm0 4h18M6.5 15h4",
  printer:
    "M7 9V3.5h10V9M7 17H4.5V9h15v8H17M7 14h10v6.5H7V14Zm9.5-2.5h.01",
  drop: "M12 3.5s6 6.6 6 10.8A6 6 0 0 1 6 14.3C6 10.1 12 3.5 12 3.5Z",
  whatsapp:
    "M4 20l1.2-4.1A8 8 0 1 1 8.3 19L4 20Zm5-11.5c0 3.5 3 6.5 6.5 6.5l1.2-1.6-2.1-1-1 1a5 5 0 0 1-2.8-2.8l1-1-1-2.1L9 8.5Z",
  minus: "M5 12h14",
  plus: "M12 5v14M5 12h14",
  info: "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18Zm0-10v6m0-9.5v.01",
  alert: "M12 3.5 2.5 20h19L12 3.5Zm0 6.5v4.5m0 2.5v.01",
  menu: "M4 6h16M4 12h16M4 18h16",
  chevron: "m9 6 6 6-6 6",
  chevronDown: "m6 9 6 6 6-6",
  truck: "M3 6h11v10H3V6Zm11 4h4l3 3v3h-7M6.5 19a2 2 0 1 0 0-4 2 2 0 0 0 0 4Zm11 0a2 2 0 1 0 0-4 2 2 0 0 0 0 4Z",
  refresh: "M20 11a8 8 0 0 0-14.6-4.5M4 4v3h3M4 13a8 8 0 0 0 14.6 4.5M20 20v-3h-3",
  chat: "M4 5h16v11H9l-5 4V5Z",
  laptop: "M5 5h14v10H5V5Zm-2 13h18",
  tool: "M14.5 6.5a4 4 0 0 0-5 5L4 17l3 3 5.5-5.5a4 4 0 0 0 5-5L15 12l-3-3 2.5-2.5Z",
} as const;

export type IconName = keyof typeof PATHS;

export function Icon({
  name,
  size = 20,
  label,
  className,
}: {
  name: IconName;
  size?: number;
  /** Si se pasa, el icono se anuncia; si no, es decorativo. */
  label?: string;
  className?: string;
}) {
  return (
    <svg
      className={className}
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.75}
      strokeLinecap="round"
      strokeLinejoin="round"
      role={label ? "img" : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
      focusable="false"
    >
      <path d={PATHS[name]} />
    </svg>
  );
}

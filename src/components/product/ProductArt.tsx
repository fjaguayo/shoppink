/*
  Imagen de producto por defecto mientras no haya foto: dibujo plano
  y limpio, en grises con el color de la tinta como único acento.
*/

export type ArtKind = "cartridge" | "toner" | "laptop" | "phone" | "console" | "desktop";
export type InkColor = "black" | "cyan" | "magenta" | "yellow" | "tricolor" | "none";

const INK: Record<InkColor, string> = {
  black: "#2a2d33",
  cyan: "#00a0dc",
  magenta: "#e4007c",
  yellow: "#ffd400",
  tricolor: "#e4007c",
  none: "#00a0dc",
};

const BODY = "#dfe2e7";
const BODY_DARK = "#b9bec7";
const EDGE = "#8a909b";
const SCREEN = "#1f2329";

// Recorte ajustado por tipo, para usar el dibujo grande (hero, ficha)
const TIGHT: Partial<Record<ArtKind, string>> = { cartridge: "62 10 76 134" };

/** Modelo corto que va impreso en la etiqueta: "Cartucho HP 305XL Negro" → "305XL". */
export function modelCode(name: string): string | undefined {
  const tokens = name.replace(/[()]/g, " ").split(/\s+/);
  const hit = tokens.find((w) => /\d/.test(w) && w.length >= 2 && w.length <= 9 && /^[A-Z0-9-]+$/i.test(w) && !/^\d+$/.test(w));
  return hit?.toUpperCase();
}

export function ProductArt({
  kind,
  ink = "none",
  label,
  tight = false,
  code,
  pack = false,
}: {
  kind: ArtKind;
  ink?: InkColor;
  label?: string;
  tight?: boolean;
  /** Modelo impreso en la etiqueta (cartuchos y tóner) */
  code?: string;
  /** Packs: se dibujan cartuchos detrás */
  pack?: boolean;
}) {
  const spot = INK[ink];
  return (
    <svg
      viewBox={(tight && TIGHT[kind]) || "0 0 200 150"}
      width="100%"
      role={label ? "img" : undefined}
      aria-label={label || undefined}
      aria-hidden={label ? undefined : true}
    >
      <ellipse cx="100" cy="138" rx="62" ry="5" fill="#000" opacity=".07" />
      {kind === "cartridge" && pack && (
        <g aria-hidden="true">
          <path d="M44 26h52v84l-8 10H52l-8-10V26Z" fill={BODY_DARK} stroke={EDGE} strokeWidth="1.5" />
          <rect x="52" y="52" width="36" height="36" rx="2" fill={ink === "tricolor" ? INK.yellow : INK.cyan} />
          <path d="M104 26h52v84l-8 10h-36l-8-10V26Z" fill={BODY_DARK} stroke={EDGE} strokeWidth="1.5" />
          <rect x="112" y="52" width="36" height="36" rx="2" fill={INK.magenta} />
        </g>
      )}
      {kind === "cartridge" && (
        <g>
          <path d="M70 18h60v94l-9 12H79l-9-12V18Z" fill={BODY} stroke={EDGE} strokeWidth="1.5" />
          <path d="M70 18h60v14H70z" fill={BODY_DARK} />
          {code && (
            <text x="100" y="28.5" textAnchor="middle" fontSize={code.length > 6 ? 7.5 : 9} fontWeight="800" fill={SCREEN} fontFamily="var(--f-sans), sans-serif">
              {code}
            </text>
          )}
          <rect x="88" y="124" width="24" height="7" rx="1" fill={SCREEN} />
          {ink === "tricolor" ? (
            <>
              <rect x="78" y="48" width="15" height="44" fill={INK.cyan} />
              <rect x="93" y="48" width="14" height="44" fill={INK.magenta} />
              <rect x="107" y="48" width="15" height="44" fill={INK.yellow} />
            </>
          ) : (
            <rect x="78" y="48" width="44" height="44" rx="2" fill={spot} />
          )}
          <rect x="78" y="98" width="26" height="3" rx="1.5" fill={EDGE} />
          <path d="M130 18v94l-9 12" fill="none" stroke="#fff" strokeOpacity=".5" strokeWidth="3" />
        </g>
      )}
      {kind === "toner" && (
        <g>
          <rect x="22" y="54" width="150" height="44" rx="6" fill={BODY} stroke={EDGE} strokeWidth="1.5" />
          <rect x="172" y="64" width="10" height="24" rx="2" fill={BODY_DARK} />
          <rect x={code ? 98 : 64} y="64" width={code ? 50 : 70} height="24" rx="2" fill={spot} />
          <rect x="30" y="62" width="22" height="28" rx="3" fill={BODY_DARK} />
          {code && (
            <text x="75" y="80" textAnchor="middle" fontSize={code.length > 6 ? 8 : 10} fontWeight="800" fill={SCREEN} fontFamily="var(--f-sans), sans-serif">
              {code}
            </text>
          )}
          <path d="M28 92h138" stroke="#fff" strokeOpacity=".6" strokeWidth="2" />
        </g>
      )}
      {kind === "laptop" && (
        <g>
          <rect x="46" y="24" width="108" height="72" rx="5" fill={SCREEN} />
          <rect x="52" y="30" width="96" height="60" rx="2" fill="#2f5d7c" />
          <path d="M52 76 82 50l22 18 18-12 26 20v14H52z" fill="#3f7aa1" />
          <path d="M28 100h144l-7 12H35z" fill={BODY} stroke={EDGE} strokeWidth="1.5" />
          <rect x="88" y="104" width="24" height="3" rx="1.5" fill={EDGE} />
        </g>
      )}
      {kind === "phone" && (
        <g>
          <rect x="72" y="14" width="56" height="114" rx="11" fill={SCREEN} />
          <rect x="77" y="22" width="46" height="98" rx="6" fill="#2f5d7c" />
          <path d="M77 92 92 74l12 10 19-22v52a6 6 0 0 1-6 6H83a6 6 0 0 1-6-6V92Z" fill="#3f7aa1" />
          <rect x="93" y="18" width="14" height="3" rx="1.5" fill="#3a3f47" />
        </g>
      )}
      {kind === "console" && (
        <g>
          <path
            d="M44 58c0-13 9-19 24-19h64c15 0 24 6 24 19l8 38c2 12-11 17-20 6l-13-13H69l-13 13c-9 11-22 6-20-6l8-38Z"
            fill={BODY}
            stroke={EDGE}
            strokeWidth="1.5"
          />
          <path d="M62 64h18M71 55v18" stroke={SCREEN} strokeWidth="5" strokeLinecap="round" />
          <circle cx="134" cy="58" r="5" fill={INK.cyan} />
          <circle cx="145" cy="68" r="5" fill={INK.magenta} />
          <circle cx="123" cy="68" r="5" fill={INK.yellow} />
          <circle cx="134" cy="78" r="5" fill={SCREEN} />
        </g>
      )}
      {kind === "desktop" && (
        <g>
          <rect x="26" y="22" width="112" height="74" rx="5" fill={SCREEN} />
          <rect x="32" y="28" width="100" height="62" rx="2" fill="#2f5d7c" />
          <path d="M32 76 60 54l20 14 20-12 32 22v12H32z" fill="#3f7aa1" />
          <path d="M74 96h16l4 22H70z" fill={BODY_DARK} />
          <rect x="58" y="118" width="48" height="5" rx="2.5" fill={BODY_DARK} />
          <rect x="148" y="34" width="30" height="88" rx="4" fill={BODY} stroke={EDGE} strokeWidth="1.5" />
          <circle cx="163" cy="48" r="3" fill={INK.cyan} />
          <rect x="155" y="60" width="16" height="3" rx="1.5" fill={EDGE} />
        </g>
      )}
    </svg>
  );
}

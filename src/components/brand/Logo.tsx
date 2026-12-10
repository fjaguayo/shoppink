import Link from "next/link";
import s from "./Logo.module.css";

/*
  Marca: gota de tinta hecha con píxeles CMYK, heredera del mosaico
  del logo actual. Cada píxel trae su desplazamiento de partida para
  que la marca se "ensamble" al cargar (solo transform/opacity).
*/
const DROP = [
  "..X..",
  ".XXX.",
  "XXXXX",
  "XXXXX",
  ".XXX.",
];
const INKS = ["var(--c)", "var(--m)", "var(--y)", "var(--k)"];

type Pixel = { x: number; y: number; fill: string; dx: number; dy: number; d: number };

const PIXELS: Pixel[] = (() => {
  const out: Pixel[] = [];
  let n = 0;
  DROP.forEach((row, y) =>
    [...row].forEach((ch, x) => {
      if (ch !== "X") return;
      // Reparto diagonal de tintas, con el negro concentrado abajo (la gota "pesa")
      const ink = y >= 3 && (x + y) % 2 === 0 ? 3 : (x + 2 * y) % 3;
      // Dispersión determinista (sin Math.random para no romper la hidratación)
      const seed = (x * 37 + y * 91 + n * 17) % 100;
      out.push({
        x,
        y,
        fill: INKS[ink],
        dx: ((seed % 9) - 4) * 3,
        dy: -6 - (seed % 5) * 2,
        d: n * 22,
      });
      n++;
    }),
  );
  return out;
})();

export function LogoMark({ size = 40, animate = true }: { size?: number; animate?: boolean }) {
  return (
    <svg
      className={`${s.mark} ${animate ? s.assemble : ""}`}
      width={size}
      height={size}
      viewBox="0 0 5 5"
      aria-hidden="true"
      focusable="false"
    >
      {PIXELS.map((p) => (
        <rect
          key={`${p.x}-${p.y}`}
          x={p.x + 0.04}
          y={p.y + 0.04}
          width={0.92}
          height={0.92}
          fill={p.fill}
          style={
            {
              "--dx": `${p.dx}px`,
              "--dy": `${p.dy}px`,
              "--d": `${p.d}ms`,
            } as React.CSSProperties
          }
        />
      ))}
    </svg>
  );
}

export function Logo({
  href = "/",
  animate = true,
  onDark = false,
}: {
  href?: string;
  animate?: boolean;
  onDark?: boolean;
}) {
  return (
    <Link
      href={href}
      className={`${s.logo} ${onDark ? s.onDark : ""}`}
    >
      <LogoMark animate={animate} size={36} />
      <span className={s.words}>
        <span className={s.name}>
          Tintas<span className={s.amp}>&amp;</span>Tóner
        </span>
        <span className={s.sub}>
          Shopp<b>Ink</b>
        </span>
        <span className="sr-only">, ir a la portada</span>
      </span>
    </Link>
  );
}

import { ImageResponse } from "next/og";

export const alt = "Tintas & Tóner ShoppInk · Fuengirola y Marbella";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

// Mosaico de píxeles del logo (C, M, Y, K)
const C = "#00a0dc", M = "#e4007c", Y = "#ffe600", K = "#15171c", _ = "transparent";
const GRID = [
  [_, _, C, _, _],
  [_, C, M, Y, _],
  [C, M, Y, K, M],
  [Y, K, C, M, Y],
  [_, M, K, C, _],
];

export default function OgImage() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", background: "#15171c", color: "#fff", padding: 80, fontFamily: "sans-serif" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 36 }}>
          <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
            {GRID.map((row, i) => (
              <div key={i} style={{ display: "flex", gap: 4 }}>
                {row.map((c, j) => (
                  <div key={j} style={{ width: 34, height: 34, background: c === K ? "#ffffff" : c }} />
                ))}
              </div>
            ))}
          </div>
          <div style={{ display: "flex", flexDirection: "column" }}>
            <div style={{ fontSize: 76, fontWeight: 900, letterSpacing: -2 }}>Tintas&amp;Tóner</div>
            <div style={{ fontSize: 40, color: "#ff5aa8", fontWeight: 700 }}>ShoppInk</div>
          </div>
        </div>
        <div style={{ marginTop: "auto", display: "flex", flexDirection: "column", gap: 12 }}>
          <div style={{ fontSize: 52, fontWeight: 800, lineHeight: 1.1 }}>Tinta, tóner e informática con precio y stock a la vista</div>
          <div style={{ fontSize: 32, color: "#c4c8d0" }}>Tiendas en Fuengirola y Marbella · Recogida gratis</div>
        </div>
        <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: 14, display: "flex" }}>
          <div style={{ flex: 1, background: C }} />
          <div style={{ flex: 1, background: M }} />
          <div style={{ flex: 1, background: Y }} />
          <div style={{ flex: 1, background: "#ffffff" }} />
        </div>
      </div>
    ),
    size,
  );
}

// Capturas de página completa a 375 / 768 / 1440 px con Edge o Chrome vía CDP.
// Uso: node scripts/capturas.mjs <prefijo> /ruta1 /ruta2 ...   (con `npm run dev` arrancado)
import { spawn } from "node:child_process";
import { mkdirSync, writeFileSync, existsSync } from "node:fs";
import { join, resolve } from "node:path";
import { tmpdir } from "node:os";

const BASE = process.env.BASE_URL ?? "http://localhost:3000";
const [prefix = "captura", ...routes] = process.argv.slice(2);
const WIDTHS = [375, 768, 1440];
const OUT = resolve(process.cwd(), "..", "capturas");
mkdirSync(OUT, { recursive: true });

const candidates = [
  "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe",
  "C:/Program Files/Microsoft/Edge/Application/msedge.exe",
  "C:/Program Files/Google/Chrome/Application/chrome.exe",
];
const browserPath = candidates.find(existsSync);
if (!browserPath) throw new Error("No encuentro Edge ni Chrome");

const port = 9333;
const proc = spawn(browserPath, [
  "--headless=new",
  `--remote-debugging-port=${port}`,
  "--disable-gpu",
  "--hide-scrollbars",
  `--user-data-dir=${join(tmpdir(), "shoppink-capturas")}`,
  "about:blank",
]);

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let target;
for (let i = 0; i < 40 && !target; i++) {
  try {
    const list = await (await fetch(`http://127.0.0.1:${port}/json`)).json();
    target = list.find((t) => t.type === "page");
  } catch {}
  if (!target) await sleep(250);
}
const ws = new WebSocket(target.webSocketDebuggerUrl);
await new Promise((r) => ws.addEventListener("open", r, { once: true }));
let id = 0;
const pending = new Map();
ws.addEventListener("message", (e) => {
  const m = JSON.parse(e.data);
  if (m.id && pending.has(m.id)) {
    pending.get(m.id)(m.result ?? m.error);
    pending.delete(m.id);
  }
});
const send = (method, params = {}) =>
  new Promise((r) => {
    const n = ++id;
    pending.set(n, r);
    ws.send(JSON.stringify({ id: n, method, params }));
  });

await send("Page.enable");

// Si alguna ruta es del panel, entra antes con las credenciales de demo (o ADMIN_USER / ADMIN_PASSWORD).
if (routes.some((r) => r.startsWith("/admin"))) {
  await send("Page.navigate", { url: BASE + "/admin/entrar" });
  await sleep(3000);
  const user = JSON.stringify(process.env.ADMIN_USER ?? "tienda");
  const pass = JSON.stringify(process.env.ADMIN_PASSWORD ?? "ShoppInk-demo-2026");
  await send("Runtime.evaluate", {
    expression: `(() => { const f = document.querySelector("main form"); if (!f) return; const set = (id, v) => { const el = document.getElementById(id); Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value").set.call(el, v); el.dispatchEvent(new Event("input", { bubbles: true })); }; set("usuario", ${user}); set("contrasena", ${pass}); f.querySelector("button[type=submit]").click(); })()`,
  });
  await sleep(3000);
}
for (const route of routes.length ? routes : ["/"]) {
  for (const w of WIDTHS) {
    const mobile = w < 768;
    await send("Emulation.setDeviceMetricsOverride", { width: w, height: 900, deviceScaleFactor: 1, mobile });
    await send("Page.navigate", { url: BASE + route });
    await sleep(3500);
    const { result } = await send("Runtime.evaluate", {
      expression: "Math.ceil(document.documentElement.scrollHeight)",
      returnByValue: true,
    });
    const h = result.value;
    await send("Emulation.setDeviceMetricsOverride", { width: w, height: h, deviceScaleFactor: 1, mobile });
    await sleep(1200);
    const shot = await send("Page.captureScreenshot", { format: "png" });
    const name = `${prefix}-${route === "/" ? "portada" : route.split("?")[0].replace(/^\//, "").replace(/[^a-z0-9]+/gi, "-")}-${w}.png`;
    writeFileSync(join(OUT, name), Buffer.from(shot.data, "base64"));
    console.log(name, `${w}x${h}`);
  }
}
ws.close();
proc.kill();

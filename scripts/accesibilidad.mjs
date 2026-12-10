// Revisión de accesibilidad con axe-core (WCAG 2.1 AA) en Edge o Chrome vía CDP.
// Uso: node scripts/accesibilidad.mjs /ruta1 /ruta2 ...   (con `npm run dev` arrancado)
import { spawn } from "node:child_process";
import { readFileSync, existsSync } from "node:fs";
import { createRequire } from "node:module";
import { join } from "node:path";
import { tmpdir } from "node:os";

const BASE = process.env.BASE_URL ?? "http://localhost:3000";
const routes = process.argv.slice(2);
const AXE = readFileSync(createRequire(import.meta.url).resolve("axe-core/axe.min.js"), "utf8");

const candidates = [
  "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe",
  "C:/Program Files/Microsoft/Edge/Application/msedge.exe",
  "C:/Program Files/Google/Chrome/Application/chrome.exe",
];
const browserPath = candidates.find(existsSync);
if (!browserPath) throw new Error("No encuentro Edge ni Chrome");

const port = 9334;
const proc = spawn(browserPath, [
  "--headless=new",
  `--remote-debugging-port=${port}`,
  "--disable-gpu",
  "--hide-scrollbars",
  `--user-data-dir=${join(tmpdir(), "shoppink-a11y")}`,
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
let total = 0;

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
  for (const [w, mobile] of [[375, true], [1440, false]]) {
    await send("Emulation.setDeviceMetricsOverride", { width: w, height: 900, deviceScaleFactor: 1, mobile });
    await send("Page.navigate", { url: BASE + route });
    await sleep(2500);
    const { result: where } = await send("Runtime.evaluate", { expression: "location.pathname", returnByValue: true });
    if (where.value !== route.split("?")[0]) console.log(`  (aviso: ${route} ha redirigido a ${where.value})`);
    await send("Runtime.evaluate", { expression: AXE });
    const { result } = await send("Runtime.evaluate", {
      expression: `axe.run(document, { runOnly: ["wcag2a","wcag2aa","wcag21a","wcag21aa","best-practice"] }).then(r => JSON.stringify(r.violations.map(v => ({ id: v.id, impact: v.impact, help: v.help, nodes: v.nodes.slice(0,3).map(n => n.target.join(" ")) }))))`,
      awaitPromise: true,
      returnByValue: true,
    });
    const v = JSON.parse(result.value);
    total += v.length;
    console.log(`${route} @${w}px: ${v.length ? v.length + " problemas" : "OK"}`);
    for (const x of v) console.log(`  [${x.impact}] ${x.id}: ${x.help}\n     ${x.nodes.join(" | ")}`);
  }
}
ws.close();
proc.kill();
process.exitCode = total ? 1 : 0;

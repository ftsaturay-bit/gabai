// Renders each synthetic report to PNG (installed Chrome) and sends it to /api/gemini/scan on :3001. Usage: node run-scan.mjs [runLabel]
import { chromium } from "playwright-core";
import fs from "node:fs";
const label = process.argv[2] ?? "run1";
const truth = JSON.parse(fs.readFileSync("truth.json"));
const browser = await chromium.launch({ channel: "chrome", headless: true });
const page = await browser.newPage({ viewport: { width: 720, height: 700 }, deviceScaleFactor: 1.5 });
fs.mkdirSync("png", { recursive: true }); fs.mkdirSync("raw", { recursive: true });
const out = {};
for (const id of Object.keys(truth)) {
  await page.goto("file://" + process.cwd().replace(/\\/g, "/") + `/reports/${id}.html`);
  const png = await page.screenshot({ fullPage: true, path: `png/${id}.png` });
  const t0 = performance.now();
  const r = await fetch("http://localhost:3001/api/gemini/scan", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ imageBase64: png.toString("base64"), mimeType: "image/png", language: "taglish" }) });
  out[id] = { status: r.status, ms: Math.round(performance.now() - t0), body: await r.json() };
  console.log(id, r.status, out[id].ms + " ms", (out[id].body.flags ?? []).map(f => f.name + "=" + f.value).join(", "));
}
await browser.close();
fs.writeFileSync(`raw/scan-${label}.json`, JSON.stringify(out, null, 2));

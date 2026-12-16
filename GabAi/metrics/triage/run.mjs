// Triage benchmark. Usage: node --import ../ts-register.mjs run.mjs <local|api> <cases|holdout> <label>
//   local -> classifyLocal() rules only (the fallback when the AI is down)
//   api   -> POST /api/classify on :3001 (Gemini first, local rules as fallback), as the app does
import fs from "node:fs";
const mode = process.argv[2] ?? "local", set = process.argv[3] ?? "cases", label = process.argv[4] ?? `${mode}-${set}`;
const { cases } = JSON.parse(fs.readFileSync(new URL(`./${set}.json`, import.meta.url)));
const out = [];
let classify;
if (mode === "local") classify = (await import("@/lib/classify")).classifyLocal;
for (const c of cases) {
  let r, ms;
  const t0 = performance.now();
  if (mode === "local") r = classify(c.type, c.text);
  else {
    const res = await fetch("http://localhost:3001/api/classify", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ type: c.type, text: c.text }) });
    const j = await res.json();
    r = j && j.department ? j : null;
  }
  ms = performance.now() - t0;
  out.push({ ...c, got: r, ms: Math.round(ms) });
  if (mode !== "local") process.stdout.write(".");
}
fs.mkdirSync(new URL("./raw/", import.meta.url), { recursive: true });
fs.writeFileSync(new URL(`./raw/${label}.json`, import.meta.url), JSON.stringify(out, null, 2));
console.log(`\nwrote raw/${label}.json (${out.length} cases)`);

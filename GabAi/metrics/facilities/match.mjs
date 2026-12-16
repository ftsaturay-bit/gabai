// Facility-match benchmark: runs the app's own ranking (sort "best", no filters) on each case.
// Usage: node --import ../ts-register.mjs match.mjs local|api   (api = classify through :3001, as the app does)
import fs from "node:fs";
import { classifyLocal } from "@/lib/classify";
import { rankFacilities } from "@/lib/facilities/rank";
import { FACILITIES, haversineKm } from "@/lib/data/facilities";
const mode = process.argv[2] ?? "local";
const { origins, cases } = JSON.parse(fs.readFileSync("match-cases.json"));
const rows = [];
for (const c of cases) {
  const [lat, lng] = origins[c.origin];
  let result;
  if (mode === "local") result = classifyLocal(c.type, c.need);
  else { const j = await (await fetch("http://localhost:3001/api/classify", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ type: c.type, text: c.need }) })).json(); result = j?.department ? j : null; }
  const ranked = rankFacilities({ origin: { lat, lng }, need: { text: c.need, result }, sort: "best", filters: [] });
  const ok = f => f.services.some(s => c.needs.includes(s));
  const top3 = ranked.slice(0, 3);
  const nearestOk = FACILITIES.filter(ok).map(f => haversineKm(lat, lng, f.lat, f.lng)).sort((a, b) => a - b)[0];
  const firstOk = ranked.find(ok);
  rows.push({ id: c.id, need: c.need, origin: c.origin, dept: result?.department ?? null, top3: top3.map(f => `${f.name} (${f.distKm.toFixed(1)} km)${ok(f) ? "" : " ✗"}`),
    hit1: top3[0] ? ok(top3[0]) : false, p3: top3.filter(ok).length / 3, anyCorrectExists: nearestOk != null,
    extraKm: firstOk && top3[0] && ok(top3[0]) ? +(top3[0].distKm - nearestOk).toFixed(2) : null });
}
const n = rows.length, f = x => (100 * x).toFixed(1) + "%";
const valid = rows.filter(r => r.anyCorrectExists);
const extra = valid.filter(r => r.extraKm != null).map(r => r.extraKm).sort((a, b) => a - b);
const s = { mode, cases: n, casesWithACorrectFacility: valid.length,
  hitAt1: valid.filter(r => r.hit1).length / valid.length, precisionAt3: valid.reduce((a, r) => a + r.p3, 0) / valid.length,
  medianExtraKmVsNearestCorrect: extra[extra.length >> 1], top1IsNearestCorrect: extra.filter(x => x <= 0.05).length + "/" + extra.length,
  misses: rows.filter(r => !r.hit1).map(r => `${r.id} ${r.need} @${r.origin} [dept ${r.dept}] -> ${r.top3[0]}`) };
fs.writeFileSync(`summary-match-${mode}.json`, JSON.stringify({ ...s, rows }, null, 2));
console.log(`[${mode}] hit@1 ${f(s.hitAt1)}, precision@3 ${f(s.precisionAt3)}, median extra km ${s.medianExtraKmVsNearestCorrect}, top-1 is nearest correct ${s.top1IsNearestCorrect}, cases with a correct facility ${valid.length}/${n}`);
console.log(s.misses.join("\n"));

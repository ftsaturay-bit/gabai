// Scores coordinate accuracy only where OSM returned the same named facility (its name starts the OSM result).
import fs from "node:fs";
const rows = JSON.parse(fs.readFileSync("raw-geo.json"));
const norm = s => s.toLowerCase().replace(/[^a-z0-9 ]/g, "").replace(/\s+/g, " ").trim();
const same = r => r.osmQuery === "name" && r.osmName && /, Manila, /.test(r.osmName) && norm(r.osmName).startsWith(norm(r.name).split(" ").slice(0, 3).join(" "));
const v = rows.filter(same).sort((a, b) => a.errorM - b.errorM);
const e = v.map(r => r.errorM), med = e[e.length >> 1];
const decimals = n => (String(n).split(".")[1] ?? "").length;
const coarse = rows.filter(r => Math.min(decimals(r.stored[0]), decimals(r.stored[1])) <= 3);
const s = {
  facilities: rows.length, verifiedInOsm: v.length, medianErrorM: med,
  within250m: v.filter(r => r.errorM <= 250).length, within500m: v.filter(r => r.errorM <= 500).length, over1km: v.filter(r => r.errorM > 1000).map(r => `${r.name}: ${r.errorM} m`),
  coarseCoordinates: coarse.length, coarseNote: "stored with 3 or fewer decimal places (about ±50–500 m)",
  notVerifiable: rows.filter(r => !same(r)).map(r => r.name),
  table: v.map(r => `${r.id} ${r.name}: ${r.errorM} m`),
};
fs.writeFileSync("summary-geo.json", JSON.stringify(s, null, 2));
console.log(JSON.stringify({ ...s, notVerifiable: s.notVerifiable.length }, null, 1));

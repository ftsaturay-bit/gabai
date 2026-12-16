// Compares each facility's stored coordinates with OpenStreetMap (Nominatim search by name), 1 request/second.
// Usage: node --import ../ts-register.mjs geo-check.mjs
import fs from "node:fs";
import { FACILITIES, haversineKm } from "@/lib/data/facilities";
const UA = "gabai-metrics/1.0 (data accuracy benchmark)";
const sleep = ms => new Promise(r => setTimeout(r, ms));
const search = async q => {
  const u = `https://nominatim.openstreetmap.org/search?format=jsonv2&limit=3&countrycodes=ph&viewbox=120.93,14.66,121.06,14.54&bounded=1&q=${encodeURIComponent(q)}`;
  const r = await fetch(u, { headers: { "User-Agent": UA } }); await sleep(1100); return r.ok ? r.json() : [];
};
const out = [];
for (const f of FACILITIES) {
  let hits = await search(f.name);
  let q = f.name;
  if (!hits.length) { q = f.address; hits = await search(f.address); }
  const h = hits[0];
  const km = h ? haversineKm(f.lat, f.lng, +h.lat, +h.lon) : null;
  out.push({ id: f.id, name: f.name, type: f.type, stored: [f.lat, f.lng], osmQuery: q === f.name ? "name" : "address", osmName: h?.display_name ?? null, osm: h ? [+h.lat, +h.lon] : null, errorM: km == null ? null : Math.round(km * 1000) });
  console.log(f.id, f.name, "->", km == null ? "not found" : Math.round(km * 1000) + " m", q === f.name ? "" : "(by address)");
}
fs.writeFileSync("raw-geo.json", JSON.stringify(out, null, 2));

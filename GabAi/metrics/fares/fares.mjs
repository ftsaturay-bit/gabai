// Fare accuracy: the app's jeepney/bus fare formulas vs the LTFRB fares in effect since 19 March 2026,
// on real road distances (public OSRM server, 1 request/second) from 6 Manila neighbourhoods to 6 public hospitals.
// Official (LTFRB, Mar 2026): traditional jeepney P14 first 4 km + P2.00/km; ordinary city bus P15 first 5 km + P2.49/km;
// aircon city bus P18 first 5 km + P2.98/km. Partial km counted as a full km; fares rounded to the nearest P0.25 as on LTFRB matrices.
// Usage: node fares.mjs before          (formulas as they were in app/api/commute/route.ts before the fix)
//        node --import ../ts-register.mjs fares.mjs after   (the app's current lib/fares.ts)
import fs from "node:fs";
const mode = process.argv[2] ?? "before";
let app = { // copied from app/api/commute/route.ts at commit 52f4a2b
  jeep: km => Math.round(Math.max(13, 13 + Math.max(0, km - 4) * 1.80)),
  bus: km => Math.round(Math.max(15, 15 + Math.max(0, km - 5) * 2.20)),
};
if (mode === "after") { const f = await import("@/lib/fares"); app = { jeep: f.jeepneyFare, bus: f.busFare }; }
const q = x => Math.round(x * 4) / 4;
const official = {
  jeep: km => q(14 + Math.max(0, Math.ceil(km) - 4) * 2.00),
  busOrdinary: km => q(15 + Math.max(0, Math.ceil(km) - 5) * 2.49),
  busAircon: km => q(18 + Math.max(0, Math.ceil(km) - 5) * 2.98),
};
const origins = { Tondo: [14.6190, 120.9680], Sampaloc: [14.6110, 120.9950], Malate: [14.5710, 120.9890], "Sta. Ana": [14.5810, 121.0130], Binondo: [14.6000, 120.9750], Pandacan: [14.5900, 121.0050] };
const dests = { PGH: [14.5778, 120.9857], "San Lazaro": [14.6138, 120.9807], JRRMMC: [14.6141, 120.9819], "Tondo Medical Center": [14.6351, 120.9631], "Ospital ng Maynila": [14.5640, 120.9864], "Ospital ng Sampaloc": [14.6079, 120.9967] };
let trips = fs.existsSync("trips.json") ? JSON.parse(fs.readFileSync("trips.json")) : null;
if (!trips) { trips = [];
for (const [o, [olat, olng]] of Object.entries(origins)) for (const [d, [dlat, dlng]] of Object.entries(dests)) {
  const r = await fetch(`https://router.project-osrm.org/route/v1/driving/${olng},${olat};${dlng},${dlat}?overview=false`, { headers: { "User-Agent": "gabai-metrics/1.0" } });
  const j = await r.json(); await new Promise(s => setTimeout(s, 1100));
  const km = Math.round(j.routes[0].distance / 100) / 10;
  trips.push({ from: o, to: d, km });
}
fs.writeFileSync("trips.json", JSON.stringify(trips, null, 1)); }
// The app uses a single jeepney ride for 1.5-8 km trips; score those (tricycle fares are set by each city, not LTFRB).
const jeepTrips = trips.filter(t => t.km > 1.5 && t.km <= 8).map(t => ({ ...t, app: app.jeep(t.km), official: official.jeep(t.km) }));
const err = jeepTrips.map(t => t.app - t.official);
const mae = err.reduce((a, e) => a + Math.abs(e), 0) / err.length;
const grid = [5, 8, 10, 15, 20, 25, 30].map(km => ({ km, appBus: app.bus(km), ordinary: official.busOrdinary(km), aircon: official.busAircon(km) }));
const s = { mode, trips: trips.length, jeepneyTrips: jeepTrips.length, meanAbsErrorPeso: +mae.toFixed(2), meanErrorPeso: +(err.reduce((a, e) => a + e, 0) / err.length).toFixed(2),
  underestimated: jeepTrips.filter(t => t.app < t.official).length, exact: jeepTrips.filter(t => t.app === t.official).length,
  meanPctUnder: +(100 * jeepTrips.reduce((a, t) => a + (t.official - t.app) / t.official, 0) / jeepTrips.length).toFixed(1),
  busGrid: grid, jeepneyTripRows: jeepTrips, otherTrips: trips.filter(t => !(t.km > 1.5 && t.km <= 8)) };
fs.writeFileSync(`summary-fares-${mode}.json`, JSON.stringify(s, null, 2));
console.log(`jeepney trips ${jeepTrips.length}/${trips.length}: MAE P${s.meanAbsErrorPeso}, mean error P${s.meanErrorPeso}, underestimated ${s.underestimated}, exact ${s.exact}, mean ${s.meanPctUnder}% below official`);
console.table(grid);

// ── LTFRB fares in effect since 19 March 2026 (traditional jeepney, ordinary city bus) ──
// A partial kilometre counts as a full one and fares are rounded to the nearest 25 centavos, as on LTFRB fare matrices.
// Rail fares are still estimates: the real LRT/MRT fares are set per station pair.
export const FARES = {
  jeepney: { base: 14, free: 4, perKm: 2.00 },
  bus:     { base: 15, free: 5, perKm: 2.49 },
  lrt:     { base: 13, max: 35 },
  mrt:     { base: 13, max: 28 },
}
const quarter = (peso: number) => Math.round(peso * 4) / 4
const roadFare = (f: { base: number; free: number; perKm: number }, km: number) =>
  quarter(f.base + Math.max(0, Math.ceil(km) - f.free) * f.perKm)
export const jeepneyFare = (km: number) => roadFare(FARES.jeepney, km)
export const busFare     = (km: number) => roadFare(FARES.bus, km)
export const lrtFare     = (km: number) => Math.min(FARES.lrt.max, Math.round(FARES.lrt.base + km * 1.5))
export const mrtFare     = (km: number) => Math.min(FARES.mrt.max, Math.round(FARES.mrt.base + km * 1.0))

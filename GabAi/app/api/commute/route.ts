import { NextResponse } from 'next/server'

import { busFare, jeepneyFare, lrtFare, mrtFare } from '@/lib/fares'
import { readJson, validateCommuteRequest } from '@/lib/requests'

// ── Haversine straight-line distance (fallback) ───────────────────────────────
function haversineKm(lat1: number, lng1: number, lat2: number, lng2: number) {
  const R = 6371, dLat = (lat2-lat1)*Math.PI/180, dLng = (lng2-lng1)*Math.PI/180
  const a = Math.sin(dLat/2)**2 + Math.cos(lat1*Math.PI/180)*Math.cos(lat2*Math.PI/180)*Math.sin(dLng/2)**2
  return Math.round(R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a)) * 10) / 10
}

// ── Smart Manila transit pattern estimator ────────────────────────────────────
function buildCommutePlan(distKm: number, facilityName: string, destLat: number, destLng: number, originLat: number, originLng: number) {
  const legs: { mode: string; instruction: string; fare: number }[] = []

  const isManilaDest   = destLat >= 14.55 && destLat <= 14.62 && destLng >= 120.97 && destLng <= 121.02
  const isQCDest       = destLat >= 14.62 && destLat <= 14.75 && destLng >= 121.01 && destLng <= 121.12
  const isMakatiDest   = destLat >= 14.54 && destLat <= 14.57 && destLng >= 121.01 && destLng <= 121.04
  const isLaguna       = destLat <= 14.30
  const isBulacan      = originLat >= 14.80
  const isMRTCorridor  = originLng >= 121.00 && originLat >= 14.62

  // Walk
  if (distKm <= 0.6) {
    legs.push({ mode: 'Walk', instruction: `Maglakad papunta sa ${facilityName}. (${distKm} km)`, fare: 0 })
    return { totalTime: `${Math.round(distKm * 12)} mins`, totalFare: 0, legs }
  }
  // Tricycle
  if (distKm <= 1.5) {
    legs.push({ mode: 'Tricycle', instruction: `Sumakay ng tricycle papunta malapit sa ${facilityName}. (${distKm} km)`, fare: 15 })
    legs.push({ mode: 'Walk', instruction: `Maglakad papasok sa ${facilityName}.`, fare: 0 })
    return { totalTime: `${Math.round(distKm * 10 + 5)} mins`, totalFare: 15, legs }
  }
  // Jeepney (short)
  if (distKm <= 8) {
    const fare = jeepneyFare(distKm)
    const via  = isManilaDest ? 'papuntang Taft Avenue / Ermita' : isQCDest ? 'papuntang Quezon City' : isMakatiDest ? 'papuntang Makati' : 'papunta sa destinasyon'
    legs.push({ mode: 'Jeepney', instruction: `Sumakay ng jeep o bus ${via}. (${distKm} km)`, fare })
    legs.push({ mode: 'Walk', instruction: `Maglakad papasok sa ${facilityName}.`, fare: 0 })
    return { totalTime: `${Math.round(distKm * 7 + 10)} mins`, totalFare: fare, legs }
  }
  // MRT/LRT + Jeepney (medium)
  if (distKm <= 20) {
    const railKm = distKm * 0.55, jeepKm = distKm * 0.38
    const useMRT   = isMRTCorridor
    const railMode = useMRT ? 'MRT' : 'LRT'
    const railLine = useMRT ? 'MRT-3' : 'LRT-1 o LRT-2'
    const railF    = useMRT ? mrtFare(railKm) : lrtFare(railKm)
    const jeepF    = jeepneyFare(jeepKm)
    const hub      = isManilaDest ? 'Taft Avenue Station' : isQCDest ? 'North Avenue Station' : isMakatiDest ? 'Ayala Station' : 'pinakamalapit na station'
    legs.push({ mode: railMode, instruction: `Sumakay ng ${railLine} hanggang ${hub}. (±${railKm.toFixed(1)} km)`, fare: railF })
    legs.push({ mode: 'Jeepney', instruction: `Mula sa ${hub}, sumakay ng jeep papuntang ${facilityName}. (±${jeepKm.toFixed(1)} km)`, fare: jeepF })
    legs.push({ mode: 'Walk', instruction: `Maglakad papasok sa ${facilityName}.`, fare: 0 })
    return { totalTime: `${Math.round(distKm * 5 + 25)} mins`, totalFare: railF + jeepF, legs }
  }
  // Bus + Jeepney (long distance)
  {
    const busKm = distKm * 0.70, jeepKm = distKm * 0.25
    const busFareAmt = busFare(busKm), jeepFareAmt = jeepneyFare(jeepKm)
    const terminal = isBulacan ? 'Monumento Bus Terminal' : isLaguna ? 'Buendia / Alabang Bus Terminal' : 'pinakamalapit na bus terminal'
    legs.push({ mode: 'Bus', instruction: `Sumakay ng bus mula sa ${terminal} papuntang malapit sa ${facilityName}. (±${busKm.toFixed(1)} km)`, fare: busFareAmt })
    legs.push({ mode: 'Jeepney', instruction: `Mula sa bus stop, sumakay ng jeep papuntang ${facilityName}. (±${jeepKm.toFixed(1)} km)`, fare: jeepFareAmt })
    legs.push({ mode: 'Walk', instruction: `Maglakad papasok sa ${facilityName}.`, fare: 0 })
    return { totalTime: `${Math.round(distKm * 4 + 40)} mins`, totalFare: busFareAmt + jeepFareAmt, legs }
  }
}

// ── Main handler ─────────────────────────────────────────────────────────────
export async function POST(req: Request) {
  const v = validateCommuteRequest(await readJson(req))
  if (!v.ok) return NextResponse.json({ error: v.error }, { status: 400 })
  const { origin, dest, facilityName } = v

  let distKm = haversineKm(origin.lat, origin.lng, dest.lat, dest.lng)
  let routeGeometry: unknown = null

  // ── OSRM: free, no API key, uses OpenStreetMap data ──────────────────────
  try {
    const osrmUrl = `https://router.project-osrm.org/route/v1/driving/${origin.lng},${origin.lat};${dest.lng},${dest.lat}?overview=full&geometries=geojson`
    const osrmRes = await fetch(osrmUrl, { signal: AbortSignal.timeout(5000) })
    const osrmData = await osrmRes.json()
    if (osrmData.code === 'Ok' && osrmData.routes?.length > 0) {
      // Road distance is more realistic than straight-line distance for city trips
      distKm = Math.round(osrmData.routes[0].distance / 100) / 10
      routeGeometry = osrmData.routes[0].geometry // GeoJSON LineString
    }
  } catch (e) {
    console.warn('[commute] OSRM unavailable, using straight-line distance:', e)
  }

  const plan = buildCommutePlan(distKm, facilityName, dest.lat, dest.lng, origin.lat, origin.lng)
  return NextResponse.json({ ...plan, routeGeometry })
}

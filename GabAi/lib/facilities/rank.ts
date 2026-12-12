import type { NeedResult } from '@/lib/classify'
import { FACILITIES, haversineKm, type Facility } from '@/lib/data/facilities'

export const TRAVEL_SPEED_KM_PER_HR = 10

export const SECONDARY_FILTERS = [
  { key: 'philhealth', label: 'PhilHealth Accredited', field: 'isPhilHealthAccredited' },
  { key: 'walkin', label: 'Walk-in', field: 'acceptsWalkIn' },
  { key: 'emergency', label: '24/7 Emergency', field: 'hasEmergency' },
  { key: 'outpatient', label: 'OPD', field: 'outpatient' },
  { key: 'inpatient', label: 'Admission', field: 'inpatient' },
  { key: 'lab', label: 'Laboratoryo', field: 'hasLaboratory' },
  { key: 'malasakit', label: 'Malasakit Center', field: 'hasMalasakitCenter' },
  { key: 'senior', label: 'Senior/PWD Lane', field: 'hasSeniorLane' },
  { key: 'referral', label: 'Tumatanggap ng Referral', field: 'acceptsReferral' },
] as const satisfies readonly { key: string; label: string; field: keyof Facility }[]

export type PrimarySort = 'best' | 'nearest' | 'free'
export type RankedFacility = Facility & { score: number; distKm: number }

const splitTokens = (s: string) => s.split(/[\s,/()·\-]+/).filter((t) => t.length >= 3)

function scoreFacility(f: Facility, needText: string, result: NeedResult | null): number {
  const query = needText.toLowerCase().trim()
  if (!query && !result) return 0
  let need = `${result?.department ?? ''} ${result?.title ?? ''} ${query}`.toLowerCase().trim()
  if (/consultation|checkup|general/.test(need)) need += ' general medicine consultation'
  const needTokens = splitTokens(need)

  let score = 0
  for (const svc of f.services) {
    const s = svc.toLowerCase()
    if (query && s === query) { score += 5; continue }
    if (need.includes(s)) { score += 3; continue }
    if (query.length >= 3 && s.includes(query)) { score += 3; continue }
    const svcTokens = splitTokens(s)
    if (needTokens.some((nt) => s.includes(nt) || svcTokens.some((st) => nt.includes(st) || st.includes(nt)))) score += 1
  }
  if (result?.careLevel) {
    const level = result.careLevel.toLowerCase()
    for (const tag of f.tags) {
      const t = tag.toLowerCase()
      if (level.includes(t) || t.includes(level)) score += 1
    }
  }
  return score
}

const isFreeOrSubsidized = (f: Facility) =>
  f.isBHC || f.isPhilHealthKonsulta || f.hasMalasakitCenter || f.tags.some((t) => t === 'DOH' || t === 'City-run')

/** Same rules as the original Before page: hard filters, relevance score, then the chosen sort. */
export function rankFacilities(args: {
  origin: { lat: number; lng: number }
  need: { text: string; result: NeedResult | null }
  sort: PrimarySort
  filters: string[]
}): RankedFacility[] {
  const { origin, need, sort, filters } = args
  let list: Facility[] = [...FACILITIES]
  for (const key of filters) {
    const def = SECONDARY_FILTERS.find((d) => d.key === key)
    if (def) list = list.filter((f) => f[def.field] === true)
  }

  const scored: RankedFacility[] = list.map((f) => ({
    ...f,
    score: scoreFacility(f, need.text, need.result),
    distKm: haversineKm(origin.lat, origin.lng, f.lat, f.lng),
  }))

  if (sort === 'nearest') {
    const sorted = scored.sort((a, b) => a.distKm - b.distKm)
    for (let hours = 1; hours <= 5; hours++) {
      const nearby = sorted.filter((f) => f.distKm <= TRAVEL_SPEED_KM_PER_HR * hours)
      if (nearby.length > 0) return nearby
    }
    return sorted
  }
  if (sort === 'free') return scored.filter(isFreeOrSubsidized).sort((a, b) => a.distKm - b.distKm)

  const hasNeed = Boolean(need.text.trim() || need.result)
  const matched = hasNeed ? scored.filter((f) => f.score > 0) : scored
  // Text that matches nothing (e.g. "asdf") gets the full list, nearest first, not an empty one.
  return (matched.length ? matched : scored).sort((a, b) => b.score - a.score || a.distKm - b.distKm)
}

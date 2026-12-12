import type { NeedResult, NeedType } from '@/lib/classify'

export type VisitStatus = 'paghahanda' | 'konsulta' | 'pag-uwi' | 'tapos'

export interface FacilityRef {
  id: string
  name: string
  address: string
  lat: number
  lng: number
  type: 'Hospital' | 'BHC' | 'Clinic'
}

export interface CommutePlan {
  totalTime: string
  totalFare: number
  legs: { mode: string; instruction: string; fare: number }[]
  geometry?: [number, number][]
}

export type InstructionCategory = 'Gamot' | 'Bawal' | 'Aktibidad' | 'Follow-up' | 'Iba pa'

export interface Instruction {
  category: InstructionCategory
  text: string
  confidence: 'clear' | 'reconstructed' | 'unclear'
}

export interface ScanFlag {
  name: string
  value: string
  note: string
}

export interface Scan {
  explanation: string
  flags: ScanFlag[]
  scannedAt: string
}

export interface Visit {
  id: string
  createdAt: string
  updatedAt: string
  status: VisitStatus
  need: { type: NeedType | null; text: string; result: NeedResult | null }
  location: { lat: number; lng: number; label?: string } | null
  facility: FacilityRef | null
  commute: CommutePlan | null
  checklist: Record<string, boolean>
  rights: { right: string; how: string; article?: string }[] | null
  instructions: Instruction[]
  referral: { specialty: string; reason: string } | null
  scans: Scan[]
  followUp: {
    status: 'improving' | 'same' | 'worse'
    message: string
    recommendedAction: string
    urgency: 'low' | 'medium' | 'high'
  } | null
  feedback: { waitTime: string; doctorHelpful: boolean; turnedAway: boolean; rating: number } | null
}

function makeId(): string {
  return globalThis.crypto?.randomUUID?.() ?? `v-${Date.now()}-${Math.random().toString(36).slice(2)}`
}

export function newVisit(now: Date = new Date()): Visit {
  const ts = now.toISOString()
  return {
    id: makeId(),
    createdAt: ts,
    updatedAt: ts,
    status: 'paghahanda',
    need: { type: null, text: '', result: null },
    location: null,
    facility: null,
    commute: null,
    checklist: {},
    rights: null,
    instructions: [],
    referral: null,
    scans: [],
    followUp: null,
    feedback: null,
  }
}

const PHASE_TO_STATUS: Record<string, VisitStatus> = {
  before: 'paghahanda',
  during: 'konsulta',
  after: 'pag-uwi',
  complete: 'tapos',
}

const FACILITY_TYPES = ['Hospital', 'BHC', 'Clinic'] as const

/* eslint-disable @typescript-eslint/no-explicit-any -- v1 data is untyped localStorage */
export function migrateEncounterV1(e: any): Visit {
  const created = e?.createdAt ? new Date(e.createdAt) : new Date()
  const base = newVisit(Number.isNaN(created.getTime()) ? new Date() : created)
  const f = e?.selectedFacility
  const hasCoords = f && Number.isFinite(Number(f.lat)) && Number.isFinite(Number(f.lng)) && f.lat !== null && f.lng !== null
  const c = e?.classification
  return {
    ...base,
    id: e?.id ?? base.id,
    updatedAt: typeof e?.updatedAt === 'string' && !Number.isNaN(Date.parse(e.updatedAt)) ? e.updatedAt : base.updatedAt,
    status: PHASE_TO_STATUS[e?.phase] ?? 'paghahanda',
    need: {
      type: e?.needType === 'diagnosis' || e?.needType === 'service' ? e.needType : null,
      text: e?.symptoms ?? '',
      result: c
        ? {
            title: c.title ?? '',
            department: c.class ?? '',
            careLevel: c.risk ?? '',
            urgent: c.risk === 'high' || Boolean(e?.carePlan?.riskFlag),
            source: 'local',
          }
        : null,
    },
    location: e?.userLocation ? { lat: e.userLocation.lat, lng: e.userLocation.lng, label: e.userLocation.address } : null,
    facility: hasCoords
      ? {
          id: String(f.id ?? ''),
          name: f.name ?? '',
          address: f.address ?? '',
          lat: Number(f.lat),
          lng: Number(f.lng),
          type: FACILITY_TYPES.includes(f.type) ? f.type : 'Hospital',
        }
      : null,
    commute: e?.commutePlan ?? null,
    checklist: e?.checklist ?? {},
    rights: Array.isArray(e?.patientRights) && e.patientRights.length ? e.patientRights : null,
    instructions: (Array.isArray(e?.toRemember) ? e.toRemember : []).filter((t: unknown) => typeof t === 'string').map((text: string) => ({ category: 'Iba pa', text, confidence: 'clear' })),
    referral:
      e?.referralTriggered && e?.referralData
        ? { specialty: e.referralData.targetSpecialty ?? '', reason: e.referralData.reason ?? '' }
        : null,
    scans: (Array.isArray(e?.documentScans) ? e.documentScans : []).filter(Boolean).map((s: any) => ({
      explanation: String(s.explanation ?? ''),
      flags: [],
      scannedAt: s.scannedAt ?? base.createdAt,
    })),
    followUp: null,
    feedback: e?.communityRating
      ? {
          waitTime: String(e.communityRating.waitTime ?? ''),
          doctorHelpful: Boolean(e.communityRating.doctorHelpful),
          turnedAway: Boolean(e.communityRating.turnedAway),
          rating: Number(e.communityRating.rating ?? 0),
        }
      : null,
  }
}
/* eslint-enable @typescript-eslint/no-explicit-any */

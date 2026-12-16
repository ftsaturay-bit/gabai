import { CONDITIONS, type ConditionData } from '@/lib/data/conditions'

export type NeedType = 'diagnosis' | 'service'

export interface NeedResult {
  title: string
  department: string
  careLevel: string
  urgent: boolean
  source: 'ai' | 'local'
}

/**
 * Emergency red flags in Filipino, Taglish and English, matched as substrings of the lowercased text.
 * Widened in Dec 2026 from the misses in metrics/triage/cases.json; metrics/triage/holdout.json was kept out of it.
 */
export const URGENT_TERMS = [
  // Chest / heart
  'chest pain', 'heart attack', 'sakit ng dibdib', 'masakit ang dibdib', 'atake sa puso',
  // Breathing / airway
  'hirap huminga', 'hindi makahinga', 'difficulty breathing', 'shortness of breath', 'asthma attack', 'throat swelling',
  'severe allergic', 'anaphyla',
  // Stroke / brain / seizures
  'stroke', 'bulol magsalita', 'tabingi ang mukha', 'nanghina ang kalahati', 'seizure', 'kombulsyon', 'naninigas ang leeg', 'stiff neck',
  'head injury',
  // Consciousness
  'nawalan ng malay', 'fainted', 'not waking up',
  // Bleeding
  'matinding pagdurugo', 'heavy bleeding', 'nagsusuka ng dugo', 'vomiting blood', 'dumudugo ang gilagid', 'may bleeding',
  // Poisoning / bites
  'lason', 'poison', 'nakalunok', 'muriatic', 'tinuklaw', 'snake bite', 'malalim ang sugat',
  // Burns / trauma
  'malalang paso', 'severe burn', 'naaksidente', 'bone sticking out',
  // Self-harm
  'magpakamatay', 'suicide', 'kill myself',
]

export const SERVICE_MAP: Record<string, { department: string; careLevel: string }> = {
  'chest x-ray': { department: 'Radiology / Diagnostic Imaging', careLevel: 'Diagnostic Center' },
  'x-ray': { department: 'Radiology / Diagnostic Imaging', careLevel: 'Diagnostic Center' },
  xray: { department: 'Radiology / Diagnostic Imaging', careLevel: 'Diagnostic Center' },
  cxr: { department: 'Radiology / Diagnostic Imaging', careLevel: 'Diagnostic Center' },
  ultrasound: { department: 'Radiology / Diagnostic Imaging', careLevel: 'Diagnostic Center or Hospital' },
  ecg: { department: 'Cardiology / ECG Lab', careLevel: 'Diagnostic Center or Hospital' },
  ekg: { department: 'Cardiology / ECG Lab', careLevel: 'Diagnostic Center or Hospital' },
  cbc: { department: 'Laboratory (Hematology)', careLevel: 'Diagnostic Center or BHC' },
  blood: { department: 'Laboratory Services', careLevel: 'Diagnostic Center or BHC' },
  mri: { department: 'Radiology / MRI', careLevel: 'Tertiary Hospital' },
  'ct scan': { department: 'Radiology / CT Scan', careLevel: 'Tertiary Hospital' },
  dialysis: { department: 'Nephrology / Dialysis', careLevel: 'Tertiary Hospital' },
  vaccination: { department: 'Immunization / Vaccine', careLevel: 'Primary/BHC' },
  vaccine: { department: 'Immunization / Vaccine', careLevel: 'Primary/BHC' },
  dental: { department: 'Dental / Oral Health', careLevel: 'Primary/BHC or Dental Clinic' },
  'check up': { department: 'General Medicine / OPD', careLevel: 'Primary/BHC' },
  checkup: { department: 'General Medicine / OPD', careLevel: 'Primary/BHC' },
  consultation: { department: 'General Medicine / OPD', careLevel: 'Primary/BHC' },
  'physical exam': { department: 'General Medicine', careLevel: 'Primary/BHC' },
  chemotherapy: { department: 'Oncology / Chemotherapy', careLevel: 'Tertiary Hospital' },
  radiation: { department: 'Oncology / Radiation Therapy', careLevel: 'Tertiary Hospital' },
  'physical therapy': { department: 'Rehabilitation Medicine', careLevel: 'Secondary/Tertiary Hospital' },
  rehab: { department: 'Rehabilitation Medicine', careLevel: 'Secondary/Tertiary Hospital' },
}

export function isUrgent(condition: { tags: string[]; careLevel: string } | null, text: string): boolean {
  if (condition) {
    if (condition.tags.includes('Emergency')) return true
    if (/\bER\b|Emergency/.test(condition.careLevel)) return true
  }
  const t = text.toLowerCase()
  return URGENT_TERMS.some((term) => t.includes(term))
}

function containsWord(haystack: string, needle: string): boolean {
  if (needle.length < 3) return false
  const esc = needle.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
  return new RegExp(`(^|[^a-z0-9])${esc}($|[^a-z0-9])`).test(haystack)
}

/** Original matching order (exact label, alias, partial, token), but partial matches must be whole words. */
export function matchCondition(text: string): ConditionData | null {
  const q = text.toLowerCase().trim()
  if (!q) return null
  const hit =
    CONDITIONS.find((c) => c.label.toLowerCase() === q) ??
    CONDITIONS.find((c) => c.searchAliases.some((a) => a.toLowerCase() === q)) ??
    CONDITIONS.find((c) => containsWord(c.label.toLowerCase(), q) || containsWord(q, c.label.toLowerCase())) ??
    CONDITIONS.find((c) => c.searchAliases.some((a) => containsWord(a.toLowerCase(), q) || containsWord(q, a.toLowerCase()))) ??
    (() => {
      const tokens = q.split(/[\s,/()\-]+/).filter((t) => t.length >= 4)
      return CONDITIONS.find((c) => {
        const hay = (c.label + ' ' + c.searchAliases.join(' ') + ' ' + c.department).toLowerCase()
        return tokens.some((t) => containsWord(hay, t))
      })
    })()
  return hit ?? null
}

function matchService(text: string): { department: string; careLevel: string } | null {
  const q = text.toLowerCase()
  for (const [key, val] of Object.entries(SERVICE_MAP)) if (q.includes(key)) return val
  return null
}

export function classifyLocal(type: NeedType, text: string): NeedResult | null {
  if (!text?.trim()) return null
  const service = type === 'service' ? matchService(text) : null
  if (service) return { title: text.trim(), ...service, urgent: isUrgent(null, text), source: 'local' }
  const match = matchCondition(text)
  if (match) {
    return {
      title: match.label,
      department: match.department,
      careLevel: match.careLevel,
      urgent: isUrgent(match, text),
      source: 'local',
    }
  }
  if (isUrgent(null, text)) {
    return { title: text.trim(), department: 'Emergency Room', careLevel: 'Emergency', urgent: true, source: 'local' }
  }
  return null
}

export type AiClassification = { recognized: boolean; title: string; department: string; careLevel: string; urgent: boolean }

/** Turns the AI's answer into a result. Urgent text always gets a result, even when the AI does not recognize it. */
export function finishAiResult(ai: AiClassification | null, type: NeedType, text: string): NeedResult | null {
  if (ai?.recognized === false) return isUrgent(null, text) ? classifyLocal(type, text) : null
  if (!ai?.title || !ai?.department || !ai?.careLevel) throw new Error('Incomplete AI result')
  return {
    title: ai.title,
    department: ai.department,
    careLevel: ai.careLevel,
    urgent: Boolean(ai.urgent) || isUrgent(matchCondition(text), text),
    source: 'ai',
  }
}

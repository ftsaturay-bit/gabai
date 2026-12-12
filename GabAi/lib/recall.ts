import type { Instruction, InstructionCategory, Visit } from '@/lib/visit'

const CATEGORIES: InstructionCategory[] = ['Gamot', 'Bawal', 'Aktibidad', 'Follow-up', 'Iba pa']
const CONFIDENCE: Instruction['confidence'][] = ['clear', 'reconstructed', 'unclear']

type RawRecall = {
  instructions?: { category?: string; instruction?: string; confidence?: string }[]
  flagged?: string[]
  referral?: { isReferred?: boolean; targetSpecialty?: string; reason?: string } | null
} | null

export function parseRecall(raw: unknown): { instructions: Instruction[]; referral: Visit['referral']; flagged?: string[] } {
  const r = (raw ?? {}) as NonNullable<RawRecall>
  const instructions: Instruction[] = (Array.isArray(r.instructions) ? r.instructions : [])
    .filter((i) => typeof i?.instruction === 'string' && i.instruction.trim())
    .map((i) => ({
      category: CATEGORIES.includes(i.category as InstructionCategory) ? (i.category as InstructionCategory) : 'Iba pa',
      text: i.instruction!.trim(),
      confidence: CONFIDENCE.includes(i.confidence as Instruction['confidence'])
        ? (i.confidence as Instruction['confidence'])
        : 'unclear',
    }))
  const ref = r.referral
  const referral =
    ref && ref.isReferred !== false && ref.targetSpecialty?.trim()
      ? { specialty: ref.targetSpecialty.trim(), reason: ref.reason?.trim() ?? '' }
      : null
  const out: { instructions: Instruction[]; referral: Visit['referral']; flagged?: string[] } = { instructions, referral }
  if (Array.isArray(r.flagged) && r.flagged.length) out.flagged = r.flagged.filter((f) => typeof f === 'string')
  return out
}

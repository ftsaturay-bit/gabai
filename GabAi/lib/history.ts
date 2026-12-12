import type { Visit } from '@/lib/visit'

export interface HistoryEntry {
  date: string
  need: string
  facility: string | null
  instructions: string[]
}

/** Short summary of past visits (not the current one), newest first, for AI context. */
export function historyForAi(visits: Visit[], currentId: string, limit = 5): HistoryEntry[] {
  return visits
    .filter((v) => v.id !== currentId && v.need.text)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
    .slice(0, limit)
    .map((v) => ({
      date: v.createdAt.slice(0, 10),
      need: v.need.text,
      facility: v.facility?.name ?? null,
      instructions: v.instructions.map((i) => i.text),
    }))
}

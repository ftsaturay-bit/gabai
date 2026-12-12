import type { Visit } from '@/lib/visit'

function hasContent(v: Visit) {
  return v.status === 'tapos' || Boolean(v.need.text || v.facility)
}

/** Visits for Alaala Ko: newest first, without empty unfinished ones, filtered by a search query. */
export function listVisits(visits: Visit[], query: string): Visit[] {
  const q = query.trim().toLowerCase()
  return visits
    .filter(hasContent)
    .filter(
      (v) =>
        !q ||
        [v.need.text, v.facility?.name ?? '', ...v.instructions.map((i) => i.text)].some((t) => t.toLowerCase().includes(q)),
    )
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
}

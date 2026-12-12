import { describe, expect, it } from 'vitest'
import { listVisits } from '@/lib/alaala'
import { newVisit, type Visit } from '@/lib/visit'

function visit(id: string, date: string, patch: Partial<Visit> = {}): Visit {
  return { ...newVisit(new Date(date)), id, ...patch }
}

const pgh = { id: 'h4', name: 'Philippine General Hospital', type: 'Hospital', lat: 0, lng: 0 } as Visit['facility']

describe('listVisits', () => {
  const visits = [
    visit('a', '2026-12-01T00:00:00Z', { status: 'tapos', need: { type: 'diagnosis', text: 'Hypertension', result: null }, facility: pgh }),
    visit('b', '2026-12-05T00:00:00Z', {
      status: 'tapos',
      need: { type: 'diagnosis', text: 'Ubo', result: null },
      instructions: [{ category: 'Gamot', text: 'Ambroxol 3x a day', confidence: 'clear' }],
    }),
    visit('c', '2026-12-10T00:00:00Z'), // empty, unfinished
  ]

  it('sorts newest first and hides empty unfinished visits', () => {
    expect(listVisits(visits, '').map((v) => v.id)).toEqual(['b', 'a'])
  })

  it('matches need text, facility name and instruction text, case-insensitive', () => {
    expect(listVisits(visits, 'hyper').map((v) => v.id)).toEqual(['a'])
    expect(listVisits(visits, 'general hospital').map((v) => v.id)).toEqual(['a'])
    expect(listVisits(visits, 'AMBROXOL').map((v) => v.id)).toEqual(['b'])
    expect(listVisits(visits, 'wala')).toEqual([])
  })

  it('keeps an unfinished visit that has content', () => {
    const active = visit('d', '2026-12-11T00:00:00Z', { need: { type: 'service', text: 'X-ray', result: null } })
    expect(listVisits([...visits, active], '').map((v) => v.id)).toEqual(['d', 'b', 'a'])
  })
})

import { describe, expect, it } from 'vitest'
import { historyForAi } from '@/lib/history'
import { newVisit } from '@/lib/visit'

describe('historyForAi', () => {
  it('summarizes finished visits other than the current one, newest first, max 5', () => {
    const visits = Array.from({ length: 7 }, (_, i) => ({
      ...newVisit(new Date(`2026-12-0${i + 1}T00:00:00Z`)),
      id: `v${i}`,
      status: 'tapos' as const,
      need: { type: 'diagnosis' as const, text: `need ${i}`, result: null },
      instructions: [{ category: 'Gamot' as const, text: `gamot ${i}`, confidence: 'clear' as const }],
    }))
    const out = historyForAi(visits, 'v6')
    expect(out).toHaveLength(5)
    expect(out[0]).toEqual({ date: '2026-12-06', need: 'need 5', facility: null, instructions: ['gamot 5'] })
    expect(out.some((h) => h.need === 'need 6')).toBe(false)
  })
})

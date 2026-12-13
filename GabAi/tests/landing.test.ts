import { existsSync } from 'node:fs'
import path from 'node:path'
import { describe, expect, it } from 'vitest'
import { FEATURES, FIGURES, HERO_IMAGE, HOTLINES, STEPS } from '@/lib/landing'

describe('landing content', () => {
  it('has exactly the two sourced figures', () => {
    expect(FIGURES.map((f) => [f.value, f.url])).toEqual([
      ['44.4%', 'https://psa.gov.ph/statistics/pnha'],
      ['51.5%', 'https://www.ncbi.nlm.nih.gov/pmc/articles/PMC9126056/'],
    ])
    for (const f of FIGURES) {
      expect(f.label.trim()).not.toBe('')
      expect(f.source.trim()).not.toBe('')
    }
  })

  it('lists the three hotlines', () => {
    expect(HOTLINES.map((h) => h.number)).toEqual(['911', '143', '1555'])
  })

  it('walks the three visit stages in order', () => {
    expect(STEPS.map((s) => s.title)).toEqual(['Paghahanda', 'Sa Konsulta', 'Pag-uwi'])
  })

  it('has four features, each with alt text and a screenshot that exists', () => {
    expect(FEATURES).toHaveLength(4)
    for (const f of FEATURES) expect(f.alt.trim()).not.toBe('')
    for (const image of [HERO_IMAGE, ...FEATURES.map((f) => f.image)]) {
      expect(existsSync(path.join('public', image)), image).toBe(true)
    }
  })
})

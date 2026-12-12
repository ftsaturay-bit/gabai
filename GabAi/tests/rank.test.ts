import { describe, expect, it } from 'vitest'
import { FACILITIES, haversineKm } from '@/lib/data/facilities'
import { buildChecklist } from '@/lib/data/checklist'
import { rankFacilities } from '@/lib/facilities/rank'
import type { FacilityRef } from '@/lib/visit'

const PGH = { lat: 14.578, lng: 120.985 }
const noNeed = { text: '', result: null }

describe('rankFacilities', () => {
  it('nearest sort starts with the closest facility within 10 km', () => {
    const list = rankFacilities({ origin: PGH, need: noNeed, sort: 'nearest', filters: [] })
    const closest = Math.min(...FACILITIES.map((f) => haversineKm(PGH.lat, PGH.lng, f.lat, f.lng)))
    expect(list[0].distKm).toBe(closest)
    expect(list.every((f) => f.distKm <= 10)).toBe(true)
  })

  it('emergency filter keeps only facilities with an ER', () => {
    const list = rankFacilities({ origin: PGH, need: noNeed, sort: 'nearest', filters: ['emergency'] })
    expect(list.length).toBeGreaterThan(0)
    expect(list.every((f) => f.hasEmergency)).toBe(true)
  })

  it('best sort with a need keeps only matching facilities', () => {
    const list = rankFacilities({ origin: PGH, need: { text: 'dialysis', result: null }, sort: 'best', filters: [] })
    expect(list.length).toBeGreaterThan(0)
    expect(list.every((f) => f.score > 0)).toBe(true)
  })

  it('free sort keeps public or subsidized facilities', () => {
    const list = rankFacilities({ origin: PGH, need: noNeed, sort: 'free', filters: [] })
    expect(list.length).toBeGreaterThan(0)
    expect(
      list.every((f) => f.isBHC || f.isPhilHealthKonsulta || f.hasMalasakitCenter || f.tags.some((t) => t === 'DOH' || t === 'City-run')),
    ).toBe(true)
  })
})

describe('buildChecklist', () => {
  const ref = (id: string): FacilityRef => ({ id, name: 'X', address: '', lat: 0, lng: 0, type: 'Hospital' })

  it('uses the PGH list for PGH', () => {
    expect(buildChecklist(ref('h4'), null).map((i) => i.id)).toContain('bluecard')
  })

  it('uses the general list elsewhere', () => {
    const ids = buildChecklist(ref('h1'), null).map((i) => i.id)
    expect(ids).toContain('id')
    expect(ids).not.toContain('bluecard')
  })
})

describe('rankFacilities with unrecognized text', () => {
  it('best sort falls back to the full list when nothing scores', () => {
    const list = rankFacilities({ origin: PGH, need: { text: 'asdf', result: null }, sort: 'best', filters: [] })
    expect(list.length).toBe(FACILITIES.length)
    expect(list[0].distKm).toBeLessThanOrEqual(list[1].distKm)
  })
})

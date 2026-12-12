import { describe, expect, it } from 'vitest'
import { migrateEncounterV1, newVisit } from '@/lib/visit'

const V1 = {
  id: 'x',
  createdAt: '2026-12-01T00:00:00Z',
  updatedAt: '2026-12-01T01:00:00Z',
  needType: 'diagnosis',
  symptoms: 'Hypertension',
  classification: { title: 'Hypertension', class: 'Cardiology', risk: 'Primary/BHC' },
  selectedFacility: { id: 'h4', name: 'Philippine General Hospital', address: 'Taft', lat: 14.578, lng: 120.985, type: 'Hospital', services: [] },
  toRemember: ['Uminom ng gamot'],
  documentScans: [{ explanation: 'Normal ang CBC', scannedAt: '2026-12-01T00:30:00Z' }],
  phase: 'complete',
  referralTriggered: false,
}

describe('newVisit', () => {
  it('starts in paghahanda with nothing filled in', () => {
    const v = newVisit(new Date('2026-12-12T00:00:00Z'))
    expect(v.status).toBe('paghahanda')
    expect(v.instructions).toEqual([])
    expect(v.scans).toEqual([])
    expect(v.need.type).toBeNull()
    expect(v.createdAt).toBe('2026-12-12T00:00:00.000Z')
  })
})

describe('migrateEncounterV1', () => {
  it('migrates a v1 encounter with selectedFacility', () => {
    const v = migrateEncounterV1(V1)
    expect(v.id).toBe('x')
    expect(v.facility?.name).toBe('Philippine General Hospital')
    expect(v.need.text).toBe('Hypertension')
    expect(v.need.result?.department).toBe('Cardiology')
    expect(v.need.result?.careLevel).toBe('Primary/BHC')
    expect(v.instructions[0]).toEqual({ category: 'Iba pa', text: 'Uminom ng gamot', confidence: 'clear' })
    expect(v.scans[0]).toEqual({ explanation: 'Normal ang CBC', flags: [], scannedAt: '2026-12-01T00:30:00Z' })
    expect(v.status).toBe('tapos')
  })

  it.each([
    ['before', 'paghahanda'],
    ['during', 'konsulta'],
    ['after', 'pag-uwi'],
    ['complete', 'tapos'],
  ])('maps phase %s → %s', (phase, status) => {
    expect(migrateEncounterV1({ ...V1, phase }).status).toBe(status)
  })

  it('keeps a referral', () => {
    const v = migrateEncounterV1({
      ...V1,
      referralTriggered: true,
      referralData: { isReferred: true, targetSpecialty: 'Cardiology', reason: 'Mataas ang BP' },
    })
    expect(v.referral).toEqual({ specialty: 'Cardiology', reason: 'Mataas ang BP' })
  })

  it('survives a nearly empty encounter', () => {
    const v = migrateEncounterV1({ id: 'y' })
    expect(v.facility).toBeNull()
    expect(v.need).toEqual({ type: null, text: '', result: null })
    expect(v.status).toBe('paghahanda')
  })
})

describe('migrateEncounterV1 edge cases', () => {
  it('keeps v1 high risk as urgent', () => {
    expect(migrateEncounterV1({ ...V1, classification: { ...V1.classification, risk: 'high' } }).need.result?.urgent).toBe(true)
  })
  it('drops a facility without coordinates', () => {
    expect(migrateEncounterV1({ ...V1, selectedFacility: { id: 'h1', name: 'X' } }).facility).toBeNull()
  })
})

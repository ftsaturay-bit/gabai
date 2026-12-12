import { describe, expect, it } from 'vitest'
import { classifyLocal, isUrgent } from '@/lib/classify'

describe('classifyLocal', () => {
  it('matches a Filipino alias to its condition', () => {
    expect(classifyLocal('diagnosis', 'tisis')).toEqual({
      title: 'Tuberculosis (PTB)',
      department: 'Infectious Disease',
      careLevel: 'Primary/BHC',
      urgent: false,
      source: 'local',
    })
  })

  it('marks Emergency-tagged conditions urgent', () => {
    expect(classifyLocal('diagnosis', 'meningitis')?.urgent).toBe(true)
  })

  it('maps services through the service map', () => {
    expect(classifyLocal('service', 'chest x-ray')?.department).toBe('Radiology / Diagnostic Imaging')
  })

  it('returns null for unknown text', () => {
    expect(classifyLocal('diagnosis', 'asdf qwer')).toBeNull()
  })
})

describe('isUrgent', () => {
  it('flags urgent words in free text', () => {
    expect(isUrgent(null, 'masakit ang dibdib, chest pain')).toBe(true)
  })

  it('does not treat "Tertiary" as ER', () => {
    expect(isUrgent({ tags: ['NCD'], careLevel: 'Tertiary Hospital' }, 'diabetes')).toBe(false)
  })
})

describe('classifyLocal keeps common matches', () => {
  it.each([
    ['Hypertension', 'Hypertension'],
    ['ubo', 'URTI (Upper Respiratory)'],
    ['masakit umihi', 'UTI (Urinary Tract Infection)'],
    ['kagat ng aso', 'Rabies Exposure'],
  ])('%s → %s', (input, label) => {
    expect(classifyLocal('diagnosis', input)?.title).toContain(label)
  })
})

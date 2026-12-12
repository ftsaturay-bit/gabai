import { describe, expect, it } from 'vitest'
import { parseRecall } from '@/lib/recall'

describe('parseRecall', () => {
  it('maps instructions and a referral', () => {
    const out = parseRecall({
      instructions: [{ category: 'Gamot', instruction: 'Paracetamol tuwing 6 oras', confidence: 'clear' }],
      flagged: [],
      referral: { isReferred: true, targetSpecialty: 'Cardiology', reason: 'Mataas ang BP' },
    })
    expect(out.instructions).toEqual([{ category: 'Gamot', text: 'Paracetamol tuwing 6 oras', confidence: 'clear' }])
    expect(out.referral).toEqual({ specialty: 'Cardiology', reason: 'Mataas ang BP' })
  })

  it('puts unknown categories under Iba pa and unknown confidence as unclear', () => {
    const out = parseRecall({ instructions: [{ category: 'Diet', instruction: 'Iwas alat', confidence: 'maybe' }] })
    expect(out.instructions[0]).toEqual({ category: 'Iba pa', text: 'Iwas alat', confidence: 'unclear' })
  })

  it('ignores an empty or false referral', () => {
    expect(parseRecall({ instructions: [], referral: null }).referral).toBeNull()
    expect(parseRecall({ instructions: [], referral: { isReferred: false, targetSpecialty: '', reason: '' } }).referral).toBeNull()
  })

  it('drops blank instructions and survives garbage', () => {
    expect(parseRecall({ instructions: [{ category: 'Gamot', instruction: ' ' }] }).instructions).toEqual([])
    expect(parseRecall(null)).toEqual({ instructions: [], referral: null })
  })
})

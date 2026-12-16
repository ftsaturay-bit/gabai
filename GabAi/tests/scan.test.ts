import { describe, expect, it } from 'vitest'
import { normalizeScan, validateScanRequest } from '@/lib/scan'

describe('normalizeScan', () => {
  it('keeps a valid result', () => {
    const raw = { explanation: 'Normal ang CBC.', flags: [{ name: 'Hemoglobin', value: '10 g/dL', note: 'Mababa' }] }
    expect(normalizeScan(raw)).toEqual(raw)
  })

  it('throws when the explanation is missing', () => {
    expect(() => normalizeScan({})).toThrow()
  })

  it('throws when the explanation is blank', () => {
    expect(() => normalizeScan({ explanation: '  ' })).toThrow()
  })

  it('defaults missing flags to an empty list', () => {
    expect(normalizeScan({ explanation: 'x' })).toEqual({ explanation: 'x', flags: [] })
  })

  it('drops malformed flags', () => {
    expect(normalizeScan({ explanation: 'x', flags: [{ name: 'A', value: '1', note: '' }, 'junk', null] }).flags).toEqual([
      { name: 'A', value: '1', note: '' },
    ])
  })
})

describe('validateScanRequest', () => {
  it('accepts a jpeg', () => {
    expect(validateScanRequest({ imageBase64: '/9j/abc', mimeType: 'image/jpeg' })).toBe(true)
  })

  it('rejects a pdf', () => {
    expect(validateScanRequest({ imageBase64: 'abc', mimeType: 'application/pdf' })).toBe(false)
  })

  it('rejects images over 6 MB of base64', () => {
    expect(validateScanRequest({ imageBase64: 'a'.repeat(6 * 1024 * 1024 + 1), mimeType: 'image/png' })).toBe(false)
  })
})

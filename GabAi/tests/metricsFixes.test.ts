import { afterEach, describe, expect, it, vi } from 'vitest'
import { URGENT_TERMS, classifyLocal } from '@/lib/classify'
import { busFare, jeepneyFare } from '@/lib/fares'
import { GeminiApiError, callGeminiJson, geminiErrorResponse } from '@/lib/gemini'
import { MAX_GEOCODE_QUERY, validateCommuteRequest } from '@/lib/requests'
import { validateScanRequest } from '@/lib/scan'

describe('LTFRB fares (March 2026)', () => {
  it('charges the P14 minimum for the first 4 km of a jeepney ride', () => {
    expect(jeepneyFare(2)).toBe(14)
    expect(jeepneyFare(4)).toBe(14)
  })
  it('counts a partial kilometre as a full one at P2.00', () => {
    expect(jeepneyFare(4.1)).toBe(16)
    expect(jeepneyFare(7.3)).toBe(22)
  })
  it('charges the ordinary city bus P15 for 5 km, then P2.49/km rounded to 25 centavos', () => {
    expect(busFare(5)).toBe(15)
    expect(busFare(8)).toBe(22.5)
  })
})

describe('validateCommuteRequest', () => {
  const ok = { originLat: 14.61, originLng: 120.99, destinationLat: 14.58, destinationLng: 120.98, facilityName: 'PGH' }
  it('accepts two points in the Philippines', () => {
    expect(validateCommuteRequest(ok)).toMatchObject({ ok: true, facilityName: 'PGH' })
  })
  it.each([
    ['missing points', {}],
    ['strings', { ...ok, originLat: 'abc' }],
    ['out of range', { ...ok, originLat: 999 }],
    ['zero (was treated as missing and guessed)', { ...ok, originLat: 0, originLng: 0 }],
  ])('rejects %s', (_, body) => {
    expect(validateCommuteRequest(body).ok).toBe(false)
  })
  it('trims a very long facility name', () => {
    const v = validateCommuteRequest({ ...ok, facilityName: 'x'.repeat(10_000) })
    expect(v.ok && v.facilityName.length).toBe(200)
  })
  it('keeps geocode queries short', () => {
    expect(MAX_GEOCODE_QUERY).toBe(200)
  })
})

describe('validateScanRequest image check', () => {
  it.each([['/9j/', 'image/jpeg'], ['iVBORw0KGgo', 'image/png'], ['UklGR', 'image/webp']])('accepts %s', (start, mimeType) => {
    expect(validateScanRequest({ imageBase64: start + 'AAAA', mimeType })).toBe(true)
  })
  it('rejects random bytes labelled as a png', () => {
    expect(validateScanRequest({ imageBase64: 'bm90IGFuIGltYWdl', mimeType: 'image/png' })).toBe(false)
  })
})

describe('callGeminiJson retry', () => {
  afterEach(() => {
    vi.unstubAllGlobals()
    vi.unstubAllEnvs()
  })
  const okBody = () => new Response(JSON.stringify({ candidates: [{ content: { parts: [{ text: '{"ok":true}' }] } }] }), { status: 200 })
  const busy = () => new Response(JSON.stringify({ error: { message: 'high demand' } }), { status: 503 })

  it('retries once after a 503 and returns the second answer', async () => {
    vi.stubEnv('GABAI_GEMINI_KEY', 'k')
    const fetchMock = vi.fn().mockResolvedValueOnce(busy()).mockResolvedValueOnce(okBody())
    vi.stubGlobal('fetch', fetchMock)
    await expect(callGeminiJson([{ text: 'hi' }], { retryDelayMs: 0 })).resolves.toEqual({ ok: true })
    expect(fetchMock).toHaveBeenCalledTimes(2)
  })
  it('gives up after the second 503', async () => {
    vi.stubEnv('GABAI_GEMINI_KEY', 'k')
    vi.stubGlobal('fetch', vi.fn().mockResolvedValueOnce(busy()).mockResolvedValueOnce(busy()))
    await expect(callGeminiJson([{ text: 'hi' }], { retryDelayMs: 0 })).rejects.toBeInstanceOf(GeminiApiError)
  })
  it('does not retry a 400 (bad upload) and maps it to a 400 for the user', async () => {
    vi.stubEnv('GABAI_GEMINI_KEY', 'k')
    const fetchMock = vi.fn().mockResolvedValue(new Response(JSON.stringify({ error: { message: 'bad image' } }), { status: 400 }))
    vi.stubGlobal('fetch', fetchMock)
    const err = await callGeminiJson([{ text: 'hi' }], { retryDelayMs: 0 }).catch((e) => e)
    expect(fetchMock).toHaveBeenCalledTimes(1)
    expect(geminiErrorResponse(err).status).toBe(400)
  })
})

describe('widened urgent terms', () => {
  it.each(['hindi makahinga', 'nakalunok ng lason', 'suicide attempt', 'vomiting blood'])('flags "%s" as urgent', (text) => {
    expect(classifyLocal('diagnosis', text)?.urgent).toBe(true)
  })
  it('does not flag routine needs', () => {
    expect(classifyLocal('diagnosis', 'sipon at ubo')?.urgent).toBe(false)
    expect(classifyLocal('service', 'chest x-ray')?.urgent).toBe(false)
  })
  it('keeps every term lowercase so substring matching works', () => {
    expect(URGENT_TERMS.every((t) => t === t.toLowerCase())).toBe(true)
  })
})

import { afterEach, describe, expect, it, vi } from 'vitest'
import {
  GEMINI_MODEL,
  GeminiParseError,
  callGeminiJson,
  getGeminiKey,
  parseGeminiJson,
} from '@/lib/gemini'

describe('parseGeminiJson', () => {
  it('parses plain JSON', () => {
    expect(parseGeminiJson('{"a":1}')).toEqual({ a: 1 })
  })

  it('strips a ```json fence', () => {
    expect(parseGeminiJson('```json\n{"a":1}\n```')).toEqual({ a: 1 })
  })

  it('throws GeminiParseError on non-JSON text', () => {
    expect(() => parseGeminiJson('Sorry, I cannot')).toThrow(GeminiParseError)
  })
})

describe('getGeminiKey', () => {
  afterEach(() => vi.unstubAllEnvs())

  it('returns null for a blank key', () => {
    vi.stubEnv('GABAI_GEMINI_KEY', '  ')
    expect(getGeminiKey()).toBeNull()
  })

  it('returns the trimmed key', () => {
    vi.stubEnv('GABAI_GEMINI_KEY', ' k ')
    expect(getGeminiKey()).toBe('k')
  })
})

describe('callGeminiJson', () => {
  afterEach(() => {
    vi.unstubAllGlobals()
    vi.unstubAllEnvs()
  })

  it('calls the configured model and returns parsed JSON', async () => {
    vi.stubEnv('GABAI_GEMINI_KEY', 'k')
    const fetchMock = vi.fn(async () =>
      new Response(JSON.stringify({ candidates: [{ content: { parts: [{ text: '{"ok":true}' }] } }] }), { status: 200 }),
    )
    vi.stubGlobal('fetch', fetchMock)

    const result = await callGeminiJson<{ ok: boolean }>([{ text: 'hi' }])

    expect(result).toEqual({ ok: true })
    const [url, init] = fetchMock.mock.calls[0] as unknown as [string, RequestInit]
    expect(url).toContain(`models/${GEMINI_MODEL}:generateContent`)
    expect(GEMINI_MODEL).toBe('gemini-2.5-flash')
    expect(JSON.parse(init.body as string).generationConfig.responseMimeType).toBe('application/json')
  })
})

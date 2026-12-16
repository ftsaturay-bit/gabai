export const GEMINI_MODEL = 'gemini-2.5-flash'

export type GeminiPart = { text: string } | { inlineData: { mimeType: string; data: string } }

export class GeminiConfigError extends Error {}
export class GeminiParseError extends Error {}
export class GeminiApiError extends Error {
  constructor(message: string, public status: number) {
    super(message)
  }
}

export function getGeminiKey(): string | null {
  const key = process.env.GABAI_GEMINI_KEY?.trim()
  return key ? key : null
}

export function parseGeminiJson<T>(raw: string): T {
  const cleaned = raw
    .trim()
    .replace(/^```(?:json)?\s*/i, '')
    .replace(/\s*```$/, '')
  try {
    return JSON.parse(cleaned) as T
  } catch {
    throw new GeminiParseError('Gemini did not return valid JSON')
  }
}

/** Overload and rate-limit answers from Gemini that are worth one more try. */
const RETRYABLE = new Set([429, 500, 503])
export const GEMINI_TIMEOUT_MS = 25_000
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms))

export async function callGeminiJson<T>(parts: GeminiPart[], opts: { temperature?: number; retryDelayMs?: number } = {}): Promise<T> {
  const key = getGeminiKey()
  if (!key) throw new GeminiConfigError('GABAI_GEMINI_KEY is not set')

  const url = `https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_MODEL}:generateContent?key=${key}`
  const body = JSON.stringify({
    contents: [{ role: 'user', parts }],
    generationConfig: { responseMimeType: 'application/json', temperature: opts.temperature ?? 0.2 },
  })
  // One retry after a short wait: "high demand" (503) spikes from Gemini usually pass within seconds.
  for (let attempt = 0; ; attempt++) {
    let res: Response
    try {
      res = await fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body, signal: AbortSignal.timeout(GEMINI_TIMEOUT_MS) })
    } catch {
      if (attempt === 0) continue
      throw new GeminiApiError('Gemini did not answer in time', 504)
    }
    const data = await res.json().catch(() => ({}))
    if (!res.ok) {
      if (attempt === 0 && RETRYABLE.has(res.status)) {
        await sleep(opts.retryDelayMs ?? 1500)
        continue
      }
      throw new GeminiApiError(data?.error?.message ?? `Gemini error ${res.status}`, res.status)
    }
    const text: string | undefined = data?.candidates?.[0]?.content?.parts?.[0]?.text
    if (!text) throw new GeminiParseError('Gemini returned no text')
    return parseGeminiJson<T>(text)
  }
}

/** Maps helper errors to a route response body + status. */
export function geminiErrorResponse(err: unknown): { body: { error: string }; status: number } {
  if (err instanceof GeminiConfigError) return { body: { error: 'Walang API key' }, status: 500 }
  // Gemini rejects unreadable uploads (broken image or audio) with 400: that is the user's input, not an outage.
  if (err instanceof GeminiApiError && err.status === 400) {
    return { body: { error: 'Hindi mabasa ang file. Subukan ang ibang larawan o recording.' }, status: 400 }
  }
  return { body: { error: 'Hindi makausap ang AI ngayon. Subukan ulit.' }, status: 502 }
}

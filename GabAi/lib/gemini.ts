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

export async function callGeminiJson<T>(parts: GeminiPart[], opts: { temperature?: number } = {}): Promise<T> {
  const key = getGeminiKey()
  if (!key) throw new GeminiConfigError('GABAI_GEMINI_KEY is not set')

  const url = `https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_MODEL}:generateContent?key=${key}`
  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      contents: [{ role: 'user', parts }],
      generationConfig: { responseMimeType: 'application/json', temperature: opts.temperature ?? 0.2 },
    }),
  })
  const data = await res.json().catch(() => ({}))
  if (!res.ok) {
    throw new GeminiApiError(data?.error?.message ?? `Gemini error ${res.status}`, res.status)
  }
  const text: string | undefined = data?.candidates?.[0]?.content?.parts?.[0]?.text
  if (!text) throw new GeminiParseError('Gemini returned no text')
  return parseGeminiJson<T>(text)
}

/** Maps helper errors to a route response body + status. */
export function geminiErrorResponse(err: unknown): { body: { error: string }; status: number } {
  if (err instanceof GeminiConfigError) return { body: { error: 'Walang API key' }, status: 500 }
  return { body: { error: 'Hindi makausap ang AI ngayon. Subukan ulit.' }, status: 502 }
}

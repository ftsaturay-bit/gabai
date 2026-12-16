import type { NeedType } from '@/lib/classify'

/** Shared request checks for the AI routes: types, sizes and allow-lists. */

export const MAX_NEED_TEXT = 500
export const MAX_NOTE_TEXT = 5000
export const MAX_AUDIO_BASE64 = 8_000_000
export const AUDIO_MIME_TYPES = ['audio/webm', 'audio/mp4', 'audio/ogg', 'audio/mpeg', 'audio/wav']
const LANGUAGES = ['filipino', 'taglish', 'english'] as const
export type Language = (typeof LANGUAGES)[number]

type Invalid = { ok: false; error: string }

/* eslint-disable @typescript-eslint/no-explicit-any -- request bodies are untyped JSON */
const obj = (body: unknown): Record<string, any> => (body && typeof body === 'object' ? (body as Record<string, any>) : {})

export function cleanText(v: unknown, max: number): string {
  return typeof v === 'string' ? v.trim().slice(0, max) : ''
}

export function cleanLanguage(v: unknown): Language {
  return LANGUAGES.includes(v as Language) ? (v as Language) : 'taglish'
}

/** At most 5 past visits, each trimmed, so the prompt stays small. */
export function cleanHistory(v: unknown): unknown[] {
  if (!Array.isArray(v)) return []
  return v.slice(0, 5).map((h) => {
    const e = obj(h)
    return {
      date: cleanText(e.date, 20),
      need: cleanText(e.need, 200),
      facility: cleanText(e.facility, 200) || null,
      instructions: Array.isArray(e.instructions) ? e.instructions.slice(0, 10).map((i: unknown) => cleanText(i, 200)) : [],
    }
  })
}

export function validateClassifyRequest(body: unknown): { ok: true; type: NeedType; text: string } | Invalid {
  const b = obj(body)
  if (b.type !== 'diagnosis' && b.type !== 'service') return { ok: false, error: 'Kailangan ang type at text.' }
  if (typeof b.text !== 'string' || !b.text.trim()) return { ok: false, error: 'Kailangan ang type at text.' }
  if (b.text.length > MAX_NEED_TEXT) return { ok: false, error: 'Masyadong mahaba ang text.' }
  return { ok: true, type: b.type, text: b.text.trim() }
}

export function validateRecallRequest(
  body: unknown,
): { ok: true; text: string; audio: { data: string; mimeType: string } | null; language: Language; history: unknown[] } | Invalid {
  const b = obj(body)
  if (b.recallInput !== undefined && typeof b.recallInput !== 'string') return { ok: false, error: 'Mali ang text.' }
  if (typeof b.recallInput === 'string' && b.recallInput.length > MAX_NOTE_TEXT) return { ok: false, error: 'Masyadong mahaba ang text.' }
  let audio: { data: string; mimeType: string } | null = null
  if (b.audioBase64 !== undefined) {
    if (typeof b.audioBase64 !== 'string' || !AUDIO_MIME_TYPES.includes(b.mimeType)) return { ok: false, error: 'Hindi suportado ang audio.' }
    if (b.audioBase64.length > MAX_AUDIO_BASE64) return { ok: false, error: 'Masyadong mahaba ang recording.' }
    audio = { data: b.audioBase64, mimeType: b.mimeType }
  }
  const text = cleanText(b.recallInput, MAX_NOTE_TEXT)
  if (!text && !audio) return { ok: false, error: 'Walang laman ang mga bilin.' }
  return { ok: true, text, audio, language: cleanLanguage(b.language), history: cleanHistory(b.history) }
}

const inPhilippines = (lat: unknown, lng: unknown) =>
  typeof lat === 'number' && typeof lng === 'number' && lat >= 4.5 && lat <= 21.5 && lng >= 116 && lng <= 127

/** Both points must be real numbers inside the Philippines; anything else is a 400, not a guessed route. */
export function validateCommuteRequest(
  body: unknown,
): { ok: true; origin: { lat: number; lng: number }; dest: { lat: number; lng: number }; facilityName: string } | Invalid {
  const b = obj(body)
  if (!inPhilippines(b.originLat, b.originLng) || !inPhilippines(b.destinationLat, b.destinationLng)) {
    return { ok: false, error: 'Kailangan ang lokasyon mo at ng pasilidad.' }
  }
  return {
    ok: true,
    origin: { lat: b.originLat, lng: b.originLng },
    dest: { lat: b.destinationLat, lng: b.destinationLng },
    facilityName: cleanText(b.facilityName, 200) || 'destinasyon',
  }
}

export const MAX_GEOCODE_QUERY = 200

/** Reads a JSON body; anything that isn't an object becomes {}. */
export async function readJson(req: Request): Promise<Record<string, any>> {
  return obj(await req.json().catch(() => null))
}
/* eslint-enable @typescript-eslint/no-explicit-any */

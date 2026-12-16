import type { ScanFlag } from '@/lib/visit'

export const SCAN_MIME_TYPES = ['image/jpeg', 'image/png', 'image/webp'] as const
export const MAX_SCAN_BASE64 = 6 * 1024 * 1024
export const SCAN_REJECT_MESSAGE = 'Larawan lang (JPG/PNG/WebP), hanggang 4MB.'

/** Base64 starts of real JPEG, PNG and WebP files ("RIFF" for WebP). Rejects random bytes labelled as an image. */
const IMAGE_SIGNATURES = ['/9j/', 'iVBORw0KGgo', 'UklGR']

export function validateScanRequest(body: { imageBase64?: unknown; mimeType?: unknown }): boolean {
  return (
    typeof body.imageBase64 === 'string' &&
    body.imageBase64.length > 0 &&
    body.imageBase64.length <= MAX_SCAN_BASE64 &&
    IMAGE_SIGNATURES.some((sig) => (body.imageBase64 as string).startsWith(sig)) &&
    SCAN_MIME_TYPES.includes(body.mimeType as (typeof SCAN_MIME_TYPES)[number])
  )
}

const isFlag = (f: unknown): f is ScanFlag =>
  typeof f === 'object' && f !== null && typeof (f as ScanFlag).name === 'string' && typeof (f as ScanFlag).value === 'string'

export function normalizeScan(raw: unknown): { explanation: string; flags: ScanFlag[] } {
  const r = (raw ?? {}) as { explanation?: unknown; flags?: unknown }
  if (typeof r.explanation !== 'string' || !r.explanation.trim()) {
    throw new Error('Scan result has no explanation')
  }
  const flags = Array.isArray(r.flags)
    ? r.flags.filter(isFlag).map((f) => ({ name: f.name, value: f.value, note: typeof f.note === 'string' ? f.note : '' }))
    : []
  return { explanation: r.explanation, flags }
}

export function scanPrompt(language: string): string {
  return `You are helping a Filipino patient understand a photo of a medical document (usually a lab result or prescription).
You are NOT a doctor. Do not diagnose and do not change any treatment.
1. If the image is not a medical document, say so plainly in "explanation" and return no flags.
2. Otherwise explain what the document shows in simple ${language}, in 3-6 short sentences. Explain medical terms.
3. List every value marked or clearly outside its printed reference range in "flags".
4. End the explanation by reminding them to ask their doctor about anything flagged.
Respond with JSON only:
{
  "explanation": "plain-language explanation",
  "flags": [{ "name": "test name", "value": "value with unit", "note": "short plain-language note, e.g. mas mababa sa normal" }]
}`
}

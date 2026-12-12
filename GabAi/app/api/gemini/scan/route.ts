import { NextResponse } from 'next/server'
import { callGeminiJson, geminiErrorResponse } from '@/lib/gemini'
import { cleanLanguage, readJson } from '@/lib/requests'
import { SCAN_REJECT_MESSAGE, normalizeScan, scanPrompt, validateScanRequest } from '@/lib/scan'

export async function POST(req: Request) {
  const body = (await readJson(req)) as { imageBase64?: string; mimeType?: string; language?: string }
  if (!validateScanRequest(body)) {
    return NextResponse.json({ error: SCAN_REJECT_MESSAGE }, { status: 400 })
  }
  try {
    const raw = await callGeminiJson<unknown>([
      { text: scanPrompt(cleanLanguage(body.language) === 'english' ? 'English' : 'Filipino/Taglish') },
      { inlineData: { mimeType: body.mimeType!, data: body.imageBase64! } },
    ])
    return NextResponse.json(normalizeScan(raw))
  } catch (err) {
    console.error('Scan API error:', err)
    const { body: errBody, status } = geminiErrorResponse(err)
    return NextResponse.json(errBody, { status })
  }
}

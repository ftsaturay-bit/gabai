import { NextResponse } from 'next/server'
import { GEMINI_MODEL, callGeminiJson, getGeminiKey } from '@/lib/gemini'

export async function GET() {
  if (!getGeminiKey()) {
    return NextResponse.json({ status: 'warn', error: 'Missing GABAI_GEMINI_KEY' })
  }
  try {
    await callGeminiJson<{ ok: boolean }>([{ text: 'Reply with the JSON {"ok": true}' }])
    return NextResponse.json({ status: 'ok', model: GEMINI_MODEL })
  } catch (err) {
    console.warn('[HealthCheck]', err)
    return NextResponse.json({ status: 'degraded', model: GEMINI_MODEL })
  }
}

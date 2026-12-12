import { NextResponse } from 'next/server'
import { classifyLocal, finishAiResult, type AiClassification, type NeedResult, type NeedType } from '@/lib/classify'
import { callGeminiJson, getGeminiKey } from '@/lib/gemini'
import { readJson, validateClassifyRequest } from '@/lib/requests'

const cache = new Map<string, NeedResult | null>()
const CACHE_LIMIT = 500

async function classifyWithAi(type: NeedType, text: string): Promise<NeedResult | null> {
  const context =
    type === 'diagnosis'
      ? `The patient says their diagnosis/condition is: "${text}".`
      : `The patient needs this healthcare service/procedure: "${text}".`
  const prompt = `${context}
You help Filipino patients in Metro Manila find the right kind of facility.
Return JSON only, exactly:
{
  "recognized": false if the text is not a real medical condition, symptom, or health service (gibberish, unrelated words); otherwise true,
  "title": "2-4 word name of the condition or service",
  "department": "the hospital department or service that handles it",
  "careLevel": "the right care level, e.g. Primary/BHC, Diagnostic Center, District Hospital, Tertiary Hospital, Emergency",
  "urgent": true or false (true only if this needs an emergency room now)
}`
  const ai = await callGeminiJson<AiClassification>([{ text: prompt }])
  return finishAiResult(ai, type, text)
}

export async function POST(req: Request) {
  const v = validateClassifyRequest(await readJson(req))
  if (!v.ok) return NextResponse.json({ error: v.error }, { status: 400 })
  const { type, text } = v

  const key = `${type}:${text.toLowerCase().trim()}`
  if (cache.has(key)) return NextResponse.json(cache.get(key) ?? { result: null })

  let result: NeedResult | null | undefined
  if (getGeminiKey()) {
    try {
      result = await classifyWithAi(type, text)
    } catch (err) {
      console.warn('[classify] AI failed, using local rules:', err)
    }
  }
  if (result === undefined) result = classifyLocal(type, text)

  if (cache.size >= CACHE_LIMIT) cache.clear()
  cache.set(key, result)
  return NextResponse.json(result ?? { result: null })
}

import { NextResponse } from 'next/server'
import { classifyLocal, isUrgent, matchCondition, type NeedResult, type NeedType } from '@/lib/classify'
import { callGeminiJson, getGeminiKey } from '@/lib/gemini'

const cache = new Map<string, NeedResult | null>()

type AiResult = { recognized: boolean; title: string; department: string; careLevel: string; urgent: boolean }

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
  const ai = await callGeminiJson<AiResult>([{ text: prompt }])
  if (ai?.recognized === false) return null
  if (!ai?.title || !ai?.department || !ai?.careLevel) throw new Error('Incomplete AI result')
  return {
    title: ai.title,
    department: ai.department,
    careLevel: ai.careLevel,
    urgent: Boolean(ai.urgent) || isUrgent(matchCondition(text), text),
    source: 'ai',
  }
}

export async function POST(req: Request) {
  const { type, text } = (await req.json().catch(() => ({}))) as { type?: NeedType; text?: string }
  if ((type !== 'diagnosis' && type !== 'service') || !text?.trim()) {
    return NextResponse.json({ error: 'Kailangan ang type at text.' }, { status: 400 })
  }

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

  cache.set(key, result)
  return NextResponse.json(result ?? { result: null })
}

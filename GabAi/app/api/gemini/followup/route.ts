import { NextRequest, NextResponse } from 'next/server'
import { callGeminiJson, geminiErrorResponse } from '@/lib/gemini'
import { MAX_NEED_TEXT, cleanHistory, cleanLanguage, cleanText, readJson } from '@/lib/requests'

export async function POST(req: NextRequest) {
  try {
    const b = await readJson(req)
    const followUpStatus = ['improving', 'same', 'worse'].includes(b.followUpStatus) ? b.followUpStatus : null
    if (!followUpStatus) return NextResponse.json({ error: 'Pumili ng kalagayan.' }, { status: 400 })
    const userMessage = cleanText(b.userMessage, 1000)
    const symptoms = cleanText(b.symptoms, MAX_NEED_TEXT)
    const toRemember = Array.isArray(b.toRemember) ? b.toRemember.slice(0, 20).map((t: unknown) => cleanText(t, 200)) : []
    const language = cleanLanguage(b.language)
    const history = cleanHistory(b.history)

    const prompt = `
You are a Filipino patient follow-up care advisor.
A patient recently visited a health facility and is now checking in on their recovery status.

Context Memory (Alaala Ko):
- Previous Encounters: ${JSON.stringify(history)}
Use this history to see if they have recurring issues.

Patient context:
- Original symptoms: ${symptoms || 'Hindi tinukoy'}
- Instructions to remember: ${Array.isArray(toRemember) && toRemember.length ? toRemember.join(', ') : 'Wala'}
- Selected status: ${followUpStatus}
- Additional details from patient: "${userMessage || 'Wala'}"

Based on this context, generate a warm, practical, plain-Filipino/Taglish follow-up message and recommended action.

Rules:
- You are NOT a doctor. Do not diagnose.
- If status is 'worse', always recommend returning to the facility or going to the ER if severe.
- If status is 'improving', affirm and remind them to complete their medications.
- If status is 'same', advise monitoring and set a clear threshold for when to return.
- Reference the original symptoms specifically if they exist.
- Keep message under 3 sentences.
- Keep recommendedAction under 2 sentences.

Output language: ${language === 'english' ? 'English' : 'Filipino/Taglish'}

Respond ONLY in this JSON format:
{
  "message": "Warm follow-up message here",
  "recommendedAction": "What they should do next",
  "urgency": "low" | "medium" | "high"
}
`

    const result = await callGeminiJson([{ text: prompt }], { temperature: 0.3 })
    return NextResponse.json(result)
  } catch (err) {
    console.error('Follow-up API error:', err)
    const { body, status } = geminiErrorResponse(err)
    return NextResponse.json(body, { status })
  }
}

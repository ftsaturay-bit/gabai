import { NextRequest, NextResponse } from 'next/server'
import { callGeminiJson, geminiErrorResponse, type GeminiPart } from '@/lib/gemini'

export async function POST(req: NextRequest) {
  try {
    
    const { recallInput, audioBase64, mimeType, script, language, history } = (await req.json()) as {
      recallInput?: string
      audioBase64?: string
      mimeType?: string
      script?: string
      language?: string
      history?: any[]
    }

    const systemPrompt = `
You are a highly capable Philippine medical instruction parser.
Your job is to listen to the patient's raw audio recording (if provided) and read their text notes (if any) from their clinic visit.
You must accurately transcribe the audio and reconstruct their notes into clear, structured, actionable instructions.

Context Memory (Alaala Ko):
- Previous Encounters: ${JSON.stringify(history || [])}
Use this history to understand if the patient is referring to previous medications or follow-up symptoms.

Inputs:
- Patient's Raw Text Notes (from Voice-to-Text UI): "${recallInput || 'None'}"
- Audio Recording: ${audioBase64 ? 'Provided' : 'None'}
- Original Script / Context (What they planned to ask): "${script || 'None'}"
- Preferred Language: ${language === 'english' ? 'English' : 'Filipino/Taglish'}

Instructions:
1. Extract and categorize every instruction mentioned in the audio and text notes.
2. Categories must be one of: "Gamot", "Bawal", "Aktibidad", "Follow-up", "Iba pa".
3. Correct any obvious misspellings of medicines (e.g. "amox" -> Amoxicillin).
4. For each instruction, assign a confidence level:
   - "clear" (explicitly stated and easy to understand)
   - "reconstructed" (you had to infer the correct intent from audio or broken text)
   - "unclear" (it's ambiguous and the patient should verify)
5. If something is potentially dangerous or highly ambiguous (e.g. "inom gamot 10 times"), add a warning to the "flagged" array.

Output MUST be valid JSON matching this schema:
{
  "instructions": [
    {
      "category": "Gamot",
      "instruction": "Uminom ng Paracetamol 3 beses isang araw",
      "confidence": "clear"
    }
  ],
  "flagged": [],
  "referral": {
    "isReferred": true,
    "targetSpecialty": "Pulmonologist",
    "reason": "Para sa ubo"
  } // Set to null if there is no explicit referral mentioned.
}
`

    const parts: GeminiPart[] = [{ text: systemPrompt }]
    
    if (audioBase64 && mimeType) {
      parts.push({
        inlineData: {
          mimeType: mimeType,
          data: audioBase64
        }
      })
    }

    const result = await callGeminiJson(parts, { temperature: 0.2 })
    return NextResponse.json(result)
  } catch (err) {
    console.error('Recall API error:', err)
    const { body, status } = geminiErrorResponse(err)
    return NextResponse.json(body, { status })
  }
}

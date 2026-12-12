'use client'

/* eslint-disable @typescript-eslint/no-explicit-any -- Web Speech API has no TS lib types */
import { AlertTriangle, CheckCircle2, Loader2, Mic, Square } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { Button } from '@/components/ui/Button'
import { Card, SectionLabel } from '@/components/ui/Card'
import { ConsentNotice } from '@/components/ui/ConsentNotice'
import { blobToBase64, getSupportedMimeType } from '@/lib/audioHelpers'
import { historyForAi } from '@/lib/history'
import { parseRecall } from '@/lib/recall'
import { useGabAiStore } from '@/lib/store'
import type { Instruction, InstructionCategory, Visit } from '@/lib/visit'

const ORDER: InstructionCategory[] = ['Gamot', 'Bawal', 'Aktibidad', 'Follow-up', 'Iba pa']
const CONFIDENCE_LABEL: Record<Instruction['confidence'], { text: string; cls: string }> = {
  clear: { text: 'Malinaw', cls: 'bg-brand-success/15 text-brand-success' },
  reconstructed: { text: 'Hinulaan', cls: 'bg-brand-warning/15 text-brand-warning' },
  unclear: { text: 'Itanong ulit', cls: 'bg-brand-danger/10 text-brand-danger' },
}

type Draft = ReturnType<typeof parseRecall>

export function TabSinabi({ visit }: { visit: Visit }) {
  return (
    <div>
      <p className="mb-4 text-[15px] text-brand-text/75">
        I-record ang sarili mong boses habang inuulit ang mga bilin ng doktor, o i-type ito. Aayusin namin para hindi mo makalimutan.
      </p>
      <ConsentNotice
        storageKey="gabai-voice-consent"
        message="Para sa iyong privacy, huwag i-record ang doktor nang walang pahintulot nila. I-record ang sarili mong boses. Ipapadala ang recording sa Google Gemini para maisulat; hindi namin ito itatago."
      >
        <Recorder visit={visit} />
      </ConsentNotice>
      {visit.instructions.length > 0 && <SavedInstructions instructions={visit.instructions} />}
    </div>
  )
}

function Recorder({ visit }: { visit: Visit }) {
  const updateVisit = useGabAiStore((s) => s.updateVisit)
  const [text, setText] = useState('')
  const [recording, setRecording] = useState(false)
  const [audio, setAudio] = useState<Blob | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [draft, setDraft] = useState<Draft | null>(null)
  const [saved, setSaved] = useState(false)
  const recorder = useRef<MediaRecorder | null>(null)
  const speech = useRef<any>(null)
  const chunks = useRef<Blob[]>([])
  const baseText = useRef('')

  useEffect(
    () => () => {
      recorder.current?.stream.getTracks().forEach((t) => t.stop())
      speech.current?.stop()
    },
    [],
  )

  const start = async () => {
    setError('')
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
      const mimeType = getSupportedMimeType()
      const rec = new MediaRecorder(stream, mimeType ? { mimeType } : undefined)
      chunks.current = []
      rec.ondataavailable = (e) => e.data.size && chunks.current.push(e.data)
      rec.onstop = () => {
        stream.getTracks().forEach((t) => t.stop())
        setAudio(new Blob(chunks.current, { type: rec.mimeType || 'audio/webm' }))
      }
      rec.start()
      recorder.current = rec

      const SR = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition
      if (SR) {
        const sr = new SR()
        sr.lang = 'fil-PH'
        sr.continuous = true
        sr.interimResults = true
        baseText.current = text ? `${text} ` : ''
        sr.onresult = (e: any) => {
          let said = ''
          for (let i = 0; i < e.results.length; i++) said += e.results[i][0].transcript
          setText(baseText.current + said)
        }
        sr.start()
        speech.current = sr
      }
      setRecording(true)
    } catch {
      setError('Hindi magamit ang mikropono. I-type na lang ang mga bilin.')
    }
  }

  const stop = () => {
    recorder.current?.stop()
    speech.current?.stop()
    setRecording(false)
  }

  const submit = async () => {
    setLoading(true)
    setError('')
    setSaved(false)
    try {
      const { user, visits } = useGabAiStore.getState()
      const audioBase64 = audio ? await blobToBase64(audio) : undefined
      const res = await fetch('/api/gemini/recall', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          recallInput: text,
          audioBase64,
          mimeType: audio?.type.split(';')[0],
          language: user?.language ?? 'taglish',
          history: historyForAi(visits, visit.id),
        }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error)
      const parsed = parseRecall(data)
      if (!parsed.instructions.length) throw new Error('Walang nakitang bilin. Subukang ulitin nang mas malinaw.')
      setDraft(parsed)
    } catch (e) {
      setError(e instanceof Error && e.message ? e.message : 'Hindi maproseso ngayon. Subukan ulit.')
    } finally {
      setLoading(false)
    }
  }

  const save = () => {
    if (!draft) return
    updateVisit(visit.id, {
      instructions: [...visit.instructions, ...draft.instructions],
      referral: draft.referral ?? visit.referral,
    })
    setDraft(null)
    setText('')
    setAudio(null)
    setSaved(true)
  }

  if (draft) {
    return (
      <Card>
        <SectionLabel>Tama ba ito?</SectionLabel>
        <InstructionList instructions={draft.instructions} />
        {draft.flagged && draft.flagged.length > 0 && (
          <div className="mt-3 rounded-xl bg-brand-warning/10 p-3 text-sm text-brand-text">
            {draft.flagged.map((f, i) => (
              <p key={i} className="flex gap-2">
                <AlertTriangle size={16} className="mt-0.5 shrink-0 text-brand-warning" /> {f}
              </p>
            ))}
          </div>
        )}
        {draft.referral && (
          <p className="mt-3 text-sm">
            <span className="font-bold">Referral:</span> {draft.referral.specialty} — {draft.referral.reason}
          </p>
        )}
        <div className="mt-5 flex flex-col gap-2 sm:flex-row sm:justify-end">
          <Button variant="ghost" onClick={() => setDraft(null)}>
            Baguhin
          </Button>
          <Button onClick={save}>I-save</Button>
        </div>
      </Card>
    )
  }

  return (
    <Card>
      <div className="flex flex-col items-center gap-3 py-2">
        <button
          type="button"
          onClick={recording ? stop : start}
          aria-label={recording ? 'Itigil ang pag-record' : 'Simulan ang pag-record'}
          className={`flex h-20 w-20 items-center justify-center rounded-full text-white shadow-md transition-transform active:scale-95 ${
            recording ? 'animate-pulse bg-brand-danger' : 'bg-brand-primary'
          }`}
        >
          {recording ? <Square size={28} /> : <Mic size={30} />}
        </button>
        <p className="text-sm font-semibold text-brand-text/70">
          {recording ? 'Nagre-record… pindutin para itigil' : audio ? 'May recording na. Puwede pang dagdagan ng text.' : 'Pindutin para mag-record'}
        </p>
      </div>
      <label htmlFor="recall-text" className="mt-3 mb-1 block text-sm font-bold">
        O i-type ang mga bilin
      </label>
      <textarea
        id="recall-text"
        value={text}
        onChange={(e) => setText(e.target.value)}
        rows={4}
        placeholder="Hal. Uminom ng amlodipine isang beses sa umaga. Iwas maalat. Balik after 2 weeks."
        className="w-full rounded-2xl border border-brand-line bg-white p-4 text-[15px] outline-none focus:border-brand-primary"
      />
      {error && <p className="mt-2 text-sm font-semibold text-brand-danger">{error}</p>}
      {saved && (
        <p className="mt-2 flex items-center gap-2 text-sm font-semibold text-brand-success">
          <CheckCircle2 size={16} /> Na-save sa visit mo.
        </p>
      )}
      <Button className="mt-4 w-full sm:w-auto" onClick={submit} disabled={loading || recording || (!text.trim() && !audio)}>
        {loading && <Loader2 size={16} className="animate-spin" />}
        Ayusin ang mga bilin
      </Button>
    </Card>
  )
}

function InstructionList({ instructions }: { instructions: Instruction[] }) {
  return (
    <div className="space-y-4">
      {ORDER.filter((c) => instructions.some((i) => i.category === c)).map((cat) => (
        <div key={cat}>
          <p className="text-xs font-bold tracking-wide text-brand-primary uppercase">{cat}</p>
          <ul className="mt-1 space-y-1.5">
            {instructions
              .filter((i) => i.category === cat)
              .map((i, idx) => (
                <li key={idx} className="flex items-start justify-between gap-3 text-sm">
                  <span>{i.text}</span>
                  <span className={`shrink-0 rounded-full px-2 py-0.5 text-[11px] font-bold ${CONFIDENCE_LABEL[i.confidence].cls}`}>
                    {CONFIDENCE_LABEL[i.confidence].text}
                  </span>
                </li>
              ))}
          </ul>
        </div>
      ))}
    </div>
  )
}

function SavedInstructions({ instructions }: { instructions: Instruction[] }) {
  return (
    <Card className="mt-5">
      <SectionLabel>Naka-save na bilin ({instructions.length})</SectionLabel>
      <InstructionList instructions={instructions} />
    </Card>
  )
}

export { InstructionList }

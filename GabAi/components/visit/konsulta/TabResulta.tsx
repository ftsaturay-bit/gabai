'use client'

import { Camera, Loader2, Volume2, VolumeX } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { Button } from '@/components/ui/Button'
import { Card, SectionLabel } from '@/components/ui/Card'
import { ConsentNotice } from '@/components/ui/ConsentNotice'
import { useGabAiStore } from '@/lib/store'
import type { Scan, Visit } from '@/lib/visit'

/** Downscales an image to a 1600px long edge and returns JPEG base64 (no data: prefix). */
async function toJpegBase64(file: File): Promise<string> {
  const bitmap = await createImageBitmap(file)
  const scale = Math.min(1, 1600 / Math.max(bitmap.width, bitmap.height))
  const canvas = document.createElement('canvas')
  canvas.width = Math.round(bitmap.width * scale)
  canvas.height = Math.round(bitmap.height * scale)
  canvas.getContext('2d')!.drawImage(bitmap, 0, 0, canvas.width, canvas.height)
  return canvas.toDataURL('image/jpeg', 0.85).split(',')[1]
}

export function TabResulta({ visit }: { visit: Visit }) {
  return (
    <div>
      <p className="mb-4 text-[15px] text-brand-text/75">
        Kunan ng litrato ang lab result o reseta. Ipapaliwanag namin ito sa simpleng salita.
      </p>
      <ConsentNotice
        storageKey="gabai-scan-consent"
        message="Ipapadala ang larawan sa Google Gemini para maipaliwanag. Hindi namin ito itatago — ang paliwanag lang ang ise-save sa visit mo."
      >
        <Scanner visit={visit} />
      </ConsentNotice>
      {[...visit.scans].reverse().map((s) => (
        <ScanResult key={s.scannedAt} scan={s} />
      ))}
    </div>
  )
}

function Scanner({ visit }: { visit: Visit }) {
  const updateVisit = useGabAiStore((s) => s.updateVisit)
  const input = useRef<HTMLInputElement>(null)
  const [preview, setPreview] = useState<string | null>(null)
  const [file, setFile] = useState<File | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => () => void (preview && URL.revokeObjectURL(preview)), [preview])

  const scan = async (f: File) => {
    setLoading(true)
    setError('')
    try {
      const imageBase64 = await toJpegBase64(f)
      const res = await fetch('/api/gemini/scan', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          imageBase64,
          mimeType: 'image/jpeg',
          language: useGabAiStore.getState().user?.language ?? 'Filipino/Taglish',
        }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error)
      const latest = useGabAiStore.getState().visits.find((v) => v.id === visit.id)
      updateVisit(visit.id, {
        scans: [...(latest?.scans ?? []), { explanation: data.explanation, flags: data.flags, scannedAt: new Date().toISOString() }],
      })
      setPreview(null)
      setFile(null)
    } catch (e) {
      setError(e instanceof Error && e.message ? e.message : 'Hindi maipaliwanag ngayon. Subukan ulit.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <Card>
      <input
        ref={input}
        type="file"
        accept="image/*"
        capture="environment"
        className="sr-only"
        aria-label="Pumili ng larawan ng resulta"
        onChange={(e) => {
          const f = e.target.files?.[0]
          e.target.value = ''
          if (!f) return
          setFile(f)
          setPreview(URL.createObjectURL(f))
          void scan(f)
        }}
      />
      {preview && (
        // eslint-disable-next-line @next/next/no-img-element -- local blob preview
        <img src={preview} alt="Napiling larawan" className="mb-4 max-h-56 w-full rounded-xl object-contain" />
      )}
      {loading ? (
        <p className="flex items-center justify-center gap-2 py-4 text-sm font-semibold text-brand-text/70">
          <Loader2 size={18} className="animate-spin" /> Binabasa ang resulta…
        </p>
      ) : (
        <Button className="w-full" onClick={() => input.current?.click()}>
          <Camera size={18} /> Kunan o pumili ng larawan
        </Button>
      )}
      {error && (
        <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
          <p className="text-sm font-semibold text-brand-danger">{error}</p>
          {file && (
            <Button variant="ghost" onClick={() => void scan(file)}>
              Subukan ulit
            </Button>
          )}
        </div>
      )}
    </Card>
  )
}

function ScanResult({ scan }: { scan: Scan }) {
  const [speaking, setSpeaking] = useState(false)

  useEffect(() => () => window.speechSynthesis?.cancel(), [])

  const toggleSpeak = () => {
    const synth = window.speechSynthesis
    if (!synth) return
    if (speaking) {
      synth.cancel()
      setSpeaking(false)
      return
    }
    const u = new SpeechSynthesisUtterance(scan.explanation)
    u.lang = 'fil-PH'
    u.onend = () => setSpeaking(false)
    synth.speak(u)
    setSpeaking(true)
  }

  return (
    <Card className="mt-4">
      <div className="flex items-start justify-between gap-3">
        <SectionLabel>Paliwanag</SectionLabel>
        <Button variant="ghost" className="min-h-9 px-3 py-1 text-xs" onClick={toggleSpeak}>
          {speaking ? <VolumeX size={14} /> : <Volume2 size={14} />}
          {speaking ? 'Itigil' : 'Basahin nang malakas'}
        </Button>
      </div>
      <p className="mt-2 text-[15px] leading-relaxed">{scan.explanation}</p>
      {scan.flags.length > 0 && (
        <div className="mt-4">
          <p className="text-xs font-bold tracking-wide text-brand-danger uppercase">Labas sa normal</p>
          <ul className="mt-2 divide-y divide-brand-line rounded-xl border border-brand-line bg-white">
            {scan.flags.map((f, i) => (
              <li key={i} className="flex items-center justify-between gap-3 px-3 py-2 text-sm">
                <span className="font-semibold">{f.name}</span>
                <span className="text-right">
                  <span className="block">{f.value}</span>
                  <span className="block text-xs text-brand-text/70">{f.note}</span>
                </span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </Card>
  )
}

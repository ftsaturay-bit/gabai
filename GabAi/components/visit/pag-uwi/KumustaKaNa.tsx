'use client'

import { Frown, Loader2, Meh, Smile, type LucideIcon } from 'lucide-react'
import { useState } from 'react'
import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { EmergencyBanner } from '@/components/ui/EmergencyBanner'
import { historyForAi } from '@/lib/history'
import { useGabAiStore } from '@/lib/store'
import type { Visit } from '@/lib/visit'

type Status = NonNullable<Visit['followUp']>['status']

const CHOICES: { key: Status; label: string; icon: LucideIcon }[] = [
  { key: 'improving', label: 'Gumagaling', icon: Smile },
  { key: 'same', label: 'Ganoon pa rin', icon: Meh },
  { key: 'worse', label: 'Lumalala', icon: Frown },
]

export function KumustaKaNa({ visit }: { visit: Visit }) {
  const updateVisit = useGabAiStore((s) => s.updateVisit)
  const [status, setStatus] = useState<Status | null>(visit.followUp?.status ?? null)
  const [note, setNote] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const submit = async () => {
    if (!status) return
    setLoading(true)
    setError('')
    try {
      const { user, visits } = useGabAiStore.getState()
      const res = await fetch('/api/gemini/followup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          followUpStatus: status,
          userMessage: note,
          symptoms: visit.need.text,
          toRemember: visit.instructions.map((i) => i.text),
          language: user?.language ?? 'taglish',
          history: historyForAi(visits, visit.id),
        }),
      })
      const data = await res.json()
      if (!res.ok || typeof data.message !== 'string') throw new Error(data.error)
      updateVisit(visit.id, {
        followUp: {
          status,
          message: data.message,
          recommendedAction: data.recommendedAction ?? '',
          urgency: ['low', 'medium', 'high'].includes(data.urgency) ? data.urgency : 'medium',
        },
      })
    } catch (e) {
      setError(e instanceof Error && e.message ? e.message : 'Hindi makuha ngayon. Subukan ulit.')
    } finally {
      setLoading(false)
    }
  }

  const f = visit.followUp

  return (
    <div>
      {f?.urgency === 'high' && <EmergencyBanner />}
      <Card>
        <p className="mb-3 text-[15px]">Kumusta ang pakiramdam mo mula nang bumisita ka?</p>
        <div role="radiogroup" aria-label="Kumusta ang pakiramdam mo" className="grid grid-cols-3 gap-2">
          {CHOICES.map(({ key, label, icon: Icon }) => (
            <button
              key={key}
              type="button"
              role="radio"
              aria-checked={status === key}
              onClick={() => setStatus(key)}
              className={`flex flex-col items-center gap-1.5 rounded-2xl border p-3 text-sm font-bold transition-colors ${
                status === key ? 'border-brand-primary bg-brand-soft text-brand-primary' : 'border-brand-line bg-white'
              }`}
            >
              <Icon size={24} />
              {label}
            </button>
          ))}
        </div>
        <label htmlFor="followup-note" className="mt-4 mb-1 block text-sm font-bold">
          Ano pa ang nararamdaman mo? <span className="font-normal text-brand-text/55">(hindi kailangan)</span>
        </label>
        <textarea
          id="followup-note"
          value={note}
          onChange={(e) => setNote(e.target.value)}
          rows={2}
          className="w-full rounded-2xl border border-brand-line bg-white p-3 text-[15px] outline-none focus:border-brand-primary"
        />
        {error && <p className="mt-2 text-sm font-semibold text-brand-danger">{error}</p>}
        <Button className="mt-3 w-full sm:w-auto" onClick={submit} disabled={!status || loading}>
          {loading && <Loader2 size={16} className="animate-spin" />}
          Ipadala
        </Button>
        {f && (
          <div className="mt-4 rounded-xl bg-brand-soft/60 p-4 text-[15px]">
            <p>{f.message}</p>
            {f.recommendedAction && <p className="mt-2 font-semibold text-brand-primary">{f.recommendedAction}</p>}
          </div>
        )}
      </Card>
    </div>
  )
}

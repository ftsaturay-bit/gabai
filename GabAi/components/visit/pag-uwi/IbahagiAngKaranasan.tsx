'use client'

import { CheckCircle2, Star } from 'lucide-react'
import { useState } from 'react'
import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { Chip } from '@/components/ui/Chip'
import { useGabAiStore } from '@/lib/store'
import type { Visit } from '@/lib/visit'

const WAIT_TIMES = ['Wala pang 1 oras', '1–3 oras', '3–5 oras', 'Higit 5 oras']

export function IbahagiAngKaranasan({ visit }: { visit: Visit }) {
  const updateVisit = useGabAiStore((s) => s.updateVisit)
  const saved = visit.feedback
  const [waitTime, setWaitTime] = useState(saved?.waitTime ?? '')
  const [doctorHelpful, setDoctorHelpful] = useState<boolean | null>(saved?.doctorHelpful ?? null)
  const [turnedAway, setTurnedAway] = useState(saved?.turnedAway ?? false)
  const [rating, setRating] = useState(saved?.rating ?? 0)
  const [done, setDone] = useState(false)

  const submit = () => {
    if (!rating || doctorHelpful === null) return
    updateVisit(visit.id, { feedback: { waitTime, doctorHelpful, turnedAway, rating } })
    setDone(true)
  }

  return (
    <Card>
      <p className="mb-4 text-[15px] text-brand-text/75">
        Makakatulong ang karanasan mo sa susunod na pasyente{visit.facility ? ` sa ${visit.facility.name}` : ''}.
      </p>

      <fieldset>
        <legend className="mb-2 text-sm font-bold">Gaano katagal ka naghintay?</legend>
        <div className="flex flex-wrap gap-2">
          {WAIT_TIMES.map((w) => (
            <Chip key={w} active={waitTime === w} onClick={() => setWaitTime(w)}>
              {w}
            </Chip>
          ))}
        </div>
      </fieldset>

      <fieldset className="mt-4">
        <legend className="mb-2 text-sm font-bold">Natulungan ka ba ng doktor?</legend>
        <div className="flex gap-2">
          <Chip active={doctorHelpful === true} onClick={() => setDoctorHelpful(true)}>
            Oo
          </Chip>
          <Chip active={doctorHelpful === false} onClick={() => setDoctorHelpful(false)}>
            Hindi
          </Chip>
        </div>
      </fieldset>

      <label className="mt-4 flex cursor-pointer items-center gap-3 text-sm font-bold">
        <input
          type="checkbox"
          checked={turnedAway}
          onChange={(e) => setTurnedAway(e.target.checked)}
          className="h-5 w-5 accent-brand-primary"
        />
        Pinauwi ako nang hindi natingnan
      </label>

      <fieldset className="mt-4">
        <legend className="mb-2 text-sm font-bold">Bigyan ng marka</legend>
        <div className="flex gap-1">
          {[1, 2, 3, 4, 5].map((n) => (
            <button
              key={n}
              type="button"
              aria-label={`${n} sa 5`}
              aria-pressed={rating === n}
              onClick={() => setRating(n)}
              className="p-1"
            >
              <Star size={30} className={n <= rating ? 'fill-brand-warning text-brand-warning' : 'text-brand-line'} />
            </button>
          ))}
        </div>
      </fieldset>

      {done ? (
        <p className="mt-4 flex items-center gap-2 font-semibold text-brand-success">
          <CheckCircle2 size={18} /> Salamat! Na-save ang karanasan mo.
        </p>
      ) : (
        <Button className="mt-4 w-full sm:w-auto" onClick={submit} disabled={!rating || doctorHelpful === null}>
          {saved ? 'I-update' : 'Ipadala'}
        </Button>
      )}
    </Card>
  )
}

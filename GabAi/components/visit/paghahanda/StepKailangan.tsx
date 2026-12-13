'use client'

import { ClipboardPlus, Loader2, Search, Stethoscope } from 'lucide-react'
import { useState } from 'react'
import { Button } from '@/components/ui/Button'
import { ResultCard } from '@/components/ui/ResultCard'
import { StepShell } from '@/components/ui/StepShell'
import type { NeedResult, NeedType } from '@/lib/classify'
import { useGabAiStore } from '@/lib/store'
import type { StageProps } from '../StageSwitch'
import { cardClass } from '@/components/ui/Card'

const CHOICES: { type: NeedType; title: string; hint: string; icon: typeof Stethoscope; placeholder: string }[] = [
  {
    type: 'diagnosis',
    title: 'May diagnosis o sintomas ako',
    hint: 'Hal. altapresyon, ubo na matagal, follow-up check-up',
    icon: Stethoscope,
    placeholder: 'Hal. Hypertension, ubo at lagnat',
  },
  {
    type: 'service',
    title: 'Kailangan ko ng serbisyo',
    hint: 'Hal. X-ray, laboratoryo, bakuna, dialysis',
    icon: ClipboardPlus,
    placeholder: 'Hal. chest x-ray, CBC, bakuna',
  },
]

async function classify(type: NeedType, text: string): Promise<NeedResult | null> {
  const res = await fetch('/api/classify', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ type, text }),
  })
  if (!res.ok) throw new Error('classify failed')
  const data = await res.json()
  return data && typeof data.title === 'string' ? (data as NeedResult) : null
}

export function StepKailangan({ visit, go }: StageProps) {
  const updateVisit = useGabAiStore((s) => s.updateVisit)
  const [text, setText] = useState(visit.need.text)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [checkedText, setCheckedText] = useState(visit.need.result ? visit.need.text : '')
  const { type, result } = visit.need
  const choice = CHOICES.find((c) => c.type === type)
  const notRecognized = Boolean(checkedText) && checkedText === text.trim() && !result

  const check = async () => {
    const q = text.trim()
    if (!type || !q) return false
    setLoading(true)
    setError('')
    try {
      const r = await classify(type, q)
      updateVisit(visit.id, { need: { type, text: q, result: r } })
      setCheckedText(q)
      return true
    } catch {
      setError('Hindi ma-check ngayon. Puwede ka pa ring magpatuloy.')
      updateVisit(visit.id, { need: { type, text: q, result: null } })
      return false
    } finally {
      setLoading(false)
    }
  }

  const next = async () => {
    if (checkedText !== text.trim()) await check()
    go({ stage: 'paghahanda', step: 'pupunta' })
  }

  return (
    <StepShell
      title="Ano ang kailangan mo?"
      subtitle="Sabihin mo kung para saan ang bisita. Tutulungan ka naming hanapin ang tamang pasilidad."
      onNext={next}
      nextDisabled={!type || !text.trim() || loading}
    >
      <div className="grid gap-3 sm:grid-cols-2">
        {CHOICES.map(({ type: t, title, hint, icon: Icon }) => {
          const active = type === t
          return (
            <button
              key={t}
              type="button"
              aria-pressed={active}
              onClick={() => {
                if (active) return
                updateVisit(visit.id, { need: { type: t, text: '', result: null } })
                setText('')
                setCheckedText('')
              }}
              className={`flex items-start gap-3 p-4 text-left ${cardClass({ interactive: true, selected: active })}`}
            >
              <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${active ? 'bg-brand-primary text-white' : 'bg-brand-soft text-brand-primary'}`}>
                <Icon size={20} />
              </span>
              <span className="flex-1">
                <span className="block font-bold text-brand-text">{title}</span>
                <span className="mt-0.5 block text-sm text-brand-text/65">{hint}</span>
              </span>
              <span
                data-radio
                aria-hidden="true"
                className={`mt-2 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border-2 ${
                  active ? 'border-brand-primary' : 'border-brand-text/25'
                }`}
              >
                {active && <span className="h-2.5 w-2.5 rounded-full bg-brand-primary" />}
              </span>
            </button>
          )
        })}
      </div>

      {choice && (
        <form
          className="mt-6"
          onSubmit={(e) => {
            e.preventDefault()
            void check()
          }}
        >
          <label htmlFor="need-text" className="mb-2 block text-sm font-bold">
            {type === 'diagnosis' ? 'Ano ang diagnosis o nararamdaman mo?' : 'Anong serbisyo ang kailangan mo?'}
          </label>
          <div className="flex flex-col gap-2 sm:flex-row">
            <input
              id="need-text"
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder={choice.placeholder}
              autoComplete="off"
              className="min-h-12 flex-1 rounded-full border border-brand-line bg-white px-5 text-[15px] outline-none focus:border-brand-primary"
            />
            <Button type="submit" disabled={!text.trim() || loading}>
              {loading ? <Loader2 size={16} className="animate-spin" /> : <Search size={16} />}
              Tingnan
            </Button>
          </div>
        </form>
      )}

      <div className="mt-5 space-y-3" aria-live="polite">
        {result && checkedText === text.trim() && <ResultCard result={result} />}
        {notRecognized && (
          <p className={`p-4 text-sm text-brand-text/80 ${cardClass()}`}>
            Hindi namin ito nakilala. Puwede ka pa ring maghanap ng pasilidad sa susunod na hakbang.
          </p>
        )}
        {error && <p className="text-sm font-semibold text-brand-danger">{error}</p>}
      </div>
    </StepShell>
  )
}

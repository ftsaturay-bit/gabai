'use client'

import { useMemo } from 'react'
import { StepShell } from '@/components/ui/StepShell'
import { buildChecklist } from '@/lib/data/checklist'
import { useGabAiStore } from '@/lib/store'
import type { StageProps } from '../StageSwitch'
import { cardClass } from '@/components/ui/Card'

export function StepDadalhin({ visit, go }: StageProps) {
  const updateVisit = useGabAiStore((s) => s.updateVisit)
  const items = useMemo(() => buildChecklist(visit.facility, visit.need.result), [visit.facility, visit.need.result])
  const ready = items.filter((i) => visit.checklist[i.id]).length

  const toggle = (id: string) => updateVisit(visit.id, { checklist: { ...visit.checklist, [id]: !visit.checklist[id] } })

  return (
    <StepShell
      title="Ano ang dadalhin"
      subtitle="Ihanda ang mga ito para mas mabilis at mas mura (o libre) ang serbisyo. I-tick kapag handa na."
      onBack={() => go({ stage: 'paghahanda', step: 'paano' })}
      onNext={() => go({ stage: 'paghahanda', step: 'katagal' })}
    >
      <p className="mb-3 text-sm font-bold text-brand-primary">
        {ready}/{items.length} handa na
      </p>
      <ul className="space-y-2">
        {items.map((item) => {
          const done = Boolean(visit.checklist[item.id])
          return (
            <li
              key={item.id}
              className={`flex gap-3 p-4 transition-colors ${cardClass()} ${
                done ? 'bg-brand-success/10 shadow-none outline outline-brand-success/30' : ''
              }`}
            >
              <input
                id={`chk-${item.id}`}
                type="checkbox"
                checked={done}
                onChange={() => toggle(item.id)}
                className="mt-1 h-5 w-5 shrink-0 cursor-pointer accent-brand-success"
              />
              <div className="min-w-0">
                <label htmlFor={`chk-${item.id}`} className={`block cursor-pointer font-bold ${done ? 'text-brand-text/60 line-through' : ''}`}>
                  {item.title}
                </label>
                <p className="mt-0.5 text-sm text-brand-text/70">{item.detail}</p>
                <details className="mt-2 text-sm">
                  <summary className="cursor-pointer font-semibold text-brand-primary">Paano kumuha</summary>
                  <p className="mt-1 text-brand-text/80">{item.how}</p>
                  <p className="mt-1 text-xs text-brand-text/60">
                    {item.cost} · {item.time}
                  </p>
                </details>
              </div>
            </li>
          )
        })}
      </ul>
    </StepShell>
  )
}

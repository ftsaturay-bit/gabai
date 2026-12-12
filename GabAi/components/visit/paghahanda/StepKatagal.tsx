'use client'

import { Clock, Lightbulb, Sunrise } from 'lucide-react'
import { Card } from '@/components/ui/Card'
import { StepShell } from '@/components/ui/StepShell'
import { REALITY_ESTIMATES } from '@/lib/data/pghEstimates'
import { useGabAiStore } from '@/lib/store'
import type { FacilityRef } from '@/lib/visit'
import type { StageProps } from '../StageSwitch'

function estimatesFor(facility: FacilityRef | null) {
  if (!facility) return []
  return REALITY_ESTIMATES.filter(
    (e) =>
      e.facilityId === facility.id ||
      (e.facilityId === 'bhc' && facility.type === 'BHC') ||
      (e.facilityId === 'all' && facility.type === 'Hospital'),
  )
}

export function StepKatagal({ visit, go }: StageProps) {
  const updateVisit = useGabAiStore((s) => s.updateVisit)
  const estimates = estimatesFor(visit.facility)

  return (
    <StepShell
      title="Gaano katagal"
      subtitle={visit.facility ? `Tantiya ng pila at oras sa ${visit.facility.name}, mula sa karanasan ng ibang pasyente.` : undefined}
      onBack={() => go({ stage: 'paghahanda', step: 'dadalhin' })}
      onNext={() => {
        updateVisit(visit.id, { status: 'konsulta' })
        go({ stage: 'konsulta', tab: 'karapatan' })
      }}
      nextLabel="Pumunta na"
    >
      {estimates.length === 0 ? (
        <Card>
          <p className="text-brand-text/80">Wala pang datos para sa pasilidad na ito.</p>
          <p className="mt-1 text-sm text-brand-text/60">Magdala ng tubig at pagkain, at pumunta nang maaga para sa mas maikling pila.</p>
        </Card>
      ) : (
        <ul className="space-y-3">
          {estimates.map((e) => (
            <li key={e.id}>
              <Card>
                <p className="font-heading text-lg font-bold text-brand-primary">{e.service}</p>
                <div className="mt-3 grid gap-2 text-sm sm:grid-cols-2">
                  <p className="flex items-center gap-2">
                    <Clock size={16} className="text-brand-primary" />
                    <span>
                      <span className="font-semibold">Hintay:</span> {e.estWait}
                    </span>
                  </p>
                  <p className="flex items-center gap-2">
                    <Sunrise size={16} className="text-brand-primary" />
                    <span>
                      <span className="font-semibold">Pinakamagandang oras:</span> {e.bestTime}
                    </span>
                  </p>
                </div>
                <blockquote className="mt-3 border-l-2 border-brand-primary/30 pl-3 text-sm text-brand-text/75 italic">{e.redditQuote}</blockquote>
                <p className="mt-3 flex gap-2 text-sm text-brand-text/80">
                  <Lightbulb size={16} className="mt-0.5 shrink-0 text-brand-warning" />
                  {e.tip}
                </p>
                <p className="mt-2 text-xs text-brand-text/50">Pinagmulan: {e.source}</p>
              </Card>
            </li>
          ))}
        </ul>
      )}
    </StepShell>
  )
}

'use client'

import { EmergencyBanner } from '@/components/ui/EmergencyBanner'
import type { PaghahandaStep } from '@/lib/visitNav'
import type { StageProps } from '../StageSwitch'
import { StepKailangan } from './StepKailangan'
import { StepPupunta } from './StepPupunta'

export function Paghahanda({ visit, go, step }: StageProps & { step: PaghahandaStep }) {
  return (
    <>
      {visit.need.result?.urgent && <EmergencyBanner />}
      {step === 'kailangan' && <StepKailangan visit={visit} go={go} />}
      {step === 'pupunta' && <StepPupunta visit={visit} go={go} />}
      {step !== 'kailangan' && step !== 'pupunta' && (
        <p className="text-brand-text/60">Ginagawa pa ang hakbang na ito.</p>
      )}
    </>
  )
}

'use client'

import { EmergencyBanner } from '@/components/ui/EmergencyBanner'
import type { PaghahandaStep } from '@/lib/visitNav'
import type { StageProps } from '../StageSwitch'
import { StepDadalhin } from './StepDadalhin'
import { StepKailangan } from './StepKailangan'
import { StepKatagal } from './StepKatagal'
import { StepPaano } from './StepPaano'
import { StepPupunta } from './StepPupunta'

export function Paghahanda({ visit, go, step }: StageProps & { step: PaghahandaStep }) {
  return (
    <>
      {visit.need.result?.urgent && <EmergencyBanner />}
      {step === 'kailangan' && <StepKailangan visit={visit} go={go} />}
      {step === 'pupunta' && <StepPupunta visit={visit} go={go} />}
      {step === 'paano' && <StepPaano visit={visit} go={go} />}
      {step === 'dadalhin' && <StepDadalhin visit={visit} go={go} />}
      {step === 'katagal' && <StepKatagal visit={visit} go={go} />}
    </>
  )
}

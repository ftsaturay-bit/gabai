'use client'

import { ArrowRight } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { useGabAiStore } from '@/lib/store'
import type { Visit } from '@/lib/visit'
import type { StageProps } from '../StageSwitch'

export function SusunodNaHakbang({ visit, go }: StageProps & { visit: Visit & { referral: NonNullable<Visit['referral']> } }) {
  const { finishVisit, startVisit, updateVisit } = useGabAiStore.getState()

  const startReferral = () => {
    finishVisit(visit.id)
    const id = startVisit()
    updateVisit(id, { need: { type: 'service', text: visit.referral.specialty, result: null } })
    go({ stage: 'paghahanda', step: 'kailangan' })
  }

  return (
    <Card>
      <p className="text-[15px]">
        Kailangan mong magpatingin sa <span className="font-bold text-brand-primary">{visit.referral.specialty}</span>.
      </p>
      {visit.referral.reason && <p className="mt-1 text-sm text-brand-text/70">{visit.referral.reason}</p>}
      <Button className="mt-4 w-full sm:w-auto" onClick={startReferral}>
        Simulan ang bagong bisita <ArrowRight size={16} />
      </Button>
      <p className="mt-2 text-xs text-brand-text/55">Matatapos at mase-save ang bisitang ito sa Alaala Ko.</p>
    </Card>
  )
}

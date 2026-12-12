'use client'

import type { Visit } from '@/lib/visit'
import type { VisitLocation } from '@/lib/visitNav'
import { Konsulta } from './konsulta/Konsulta'
import { Paghahanda } from './paghahanda/Paghahanda'

export type StageProps = { visit: Visit; go: (loc: VisitLocation) => void }

export function StageSwitch({ loc, visit, go }: { loc: VisitLocation } & StageProps) {
  if (loc.stage === 'paghahanda') return <Paghahanda visit={visit} go={go} step={loc.step} />
  if (loc.stage === 'konsulta') return <Konsulta visit={visit} go={go} tab={loc.tab} />
  return <p className="text-brand-text/60">Ginagawa pa ang bahaging ito ({loc.stage}).</p>
}

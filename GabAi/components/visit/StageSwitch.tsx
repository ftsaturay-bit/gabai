'use client'

import type { Visit } from '@/lib/visit'
import type { VisitLocation } from '@/lib/visitNav'

export type StageProps = { visit: Visit; go: (loc: VisitLocation) => void }

export function StageSwitch({ loc, visit, go }: { loc: VisitLocation } & StageProps) {
  void visit
  void go
  return <p className="text-brand-text/60">Ginagawa pa ang bahaging ito ({loc.stage}).</p>
}

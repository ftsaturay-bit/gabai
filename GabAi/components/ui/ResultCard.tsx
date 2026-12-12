import { Stethoscope } from 'lucide-react'
import type { NeedResult } from '@/lib/classify'
import { Card, SectionLabel } from './Card'

export function ResultCard({ result }: { result: NeedResult }) {
  return (
    <Card className="flex gap-4">
      <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-brand-soft text-brand-primary">
        <Stethoscope size={22} />
      </div>
      <div className="min-w-0 flex-1">
        <SectionLabel>Ang nakita namin</SectionLabel>
        <p className="font-heading text-xl font-bold text-brand-primary">{result.title}</p>
        <dl className="mt-2 grid gap-1 text-sm text-brand-text/80 sm:grid-cols-2">
          <div>
            <dt className="inline font-semibold">Departamento: </dt>
            <dd className="inline">{result.department}</dd>
          </div>
          <div>
            <dt className="inline font-semibold">Antas ng pasilidad: </dt>
            <dd className="inline">{result.careLevel}</dd>
          </div>
        </dl>
      </div>
    </Card>
  )
}

'use client'

import { CheckCircle2 } from 'lucide-react'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/Button'
import { useGabAiStore } from '@/lib/store'
import type { StageProps } from '../StageSwitch'
import { Buod } from './Buod'
import { IbahagiAngKaranasan } from './IbahagiAngKaranasan'
import { KumustaKaNa } from './KumustaKaNa'
import { SusunodNaHakbang } from './SusunodNaHakbang'

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section>
      <h2 className="mb-3 font-heading text-xl font-bold text-brand-primary">{title}</h2>
      {children}
    </section>
  )
}

export function PagUwi({ visit, go }: StageProps) {
  const router = useRouter()
  const finishVisit = useGabAiStore((s) => s.finishVisit)

  return (
    <div className="animate-[stepIn_260ms_ease-out]">
      <h1 className="font-heading text-3xl font-extrabold leading-[1.1] tracking-tight text-brand-primary sm:text-[2.6rem]">Pag-uwi</h1>
      <p className="mt-2 text-[15px] text-brand-text/70">Ang buod ng bisita mo at ang mga susunod na gagawin.</p>

      <div className="mt-8 grid gap-8 lg:grid-cols-2 lg:items-start">
        <div className="lg:sticky lg:top-24">
          <Section title="Buod ng Bisita">
            <Buod visit={visit} />
          </Section>
        </div>
        <div className="space-y-8">
          {visit.referral && (
            <Section title="Susunod na Hakbang">
              <SusunodNaHakbang visit={{ ...visit, referral: visit.referral }} go={go} />
            </Section>
          )}

          <Section title="Kumusta Ka Na?">
            <KumustaKaNa visit={visit} />
          </Section>

          <Section title="Ibahagi ang Karanasan">
            <IbahagiAngKaranasan visit={visit} />
          </Section>
        </div>
      </div>

      <div className="mt-10 flex justify-end border-t border-brand-line pt-5">
        <Button
          onClick={() => {
            finishVisit(visit.id)
            router.push('/alaala')
          }}
        >
          <CheckCircle2 size={16} /> Tapusin ang Bisita
        </Button>
      </div>
    </div>
  )
}

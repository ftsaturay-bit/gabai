'use client'

import { ArrowRight, FileText, MessageSquareText, Scale } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { SegmentedControl } from '@/components/ui/SegmentedControl'
import { useGabAiStore } from '@/lib/store'
import type { KonsultaTab } from '@/lib/visitNav'
import type { StageProps } from '../StageSwitch'
import { TabKarapatan } from './TabKarapatan'
import { TabResulta } from './TabResulta'
import { TabSinabi } from './TabSinabi'

const TABS: { key: KonsultaTab; label: string; icon: typeof Scale }[] = [
  { key: 'karapatan', label: 'Karapatan Mo', icon: Scale },
  { key: 'sinabi', label: 'Ano ang Sinabi ng Doktor', icon: MessageSquareText },
  { key: 'resulta', label: 'Ipaliwanag ang Resulta', icon: FileText },
]

export function Konsulta({ visit, go, tab }: StageProps & { tab: KonsultaTab }) {
  const updateVisit = useGabAiStore((s) => s.updateVisit)
  const current = TABS.find((t) => t.key === tab)!

  return (
    <section className="animate-[stepIn_260ms_ease-out]">
      <h1 className="font-heading text-3xl font-extrabold leading-[1.1] tracking-tight text-brand-primary sm:text-[2.6rem]">
        {current.label}
      </h1>
      {visit.facility && <p className="mt-2 text-[15px] text-brand-text/70">Sa {visit.facility.name}</p>}

      <SegmentedControl
        role="tabs"
        ariaLabel="Sa Konsulta"
        className="mt-5"
        value={tab}
        onChange={(key) => go({ stage: 'konsulta', tab: key })}
        options={TABS.map(({ key, label, icon: Icon }) => ({
          value: key,
          label: (
            <>
              <Icon size={16} /> {label}
            </>
          ),
        }))}
      />

      <div role="tabpanel" aria-label={current.label} className="mt-6 max-w-4xl">
        {tab === 'karapatan' && <TabKarapatan visit={visit} />}
        {tab === 'sinabi' && <TabSinabi visit={visit} />}
        {tab === 'resulta' && <TabResulta visit={visit} />}
      </div>

      <div className="mt-8 flex justify-end border-t border-brand-line pt-5">
        <Button
          onClick={() => {
            updateVisit(visit.id, { status: 'pag-uwi' })
            go({ stage: 'pag-uwi' })
          }}
        >
          Tapos na ang konsulta <ArrowRight size={16} />
        </Button>
      </div>
    </section>
  )
}

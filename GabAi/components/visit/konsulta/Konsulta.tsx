'use client'

import { ArrowRight, FileText, MessageSquareText, Scale } from 'lucide-react'
import { Button } from '@/components/ui/Button'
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
      <h1 className="font-heading text-3xl font-extrabold leading-tight tracking-tight text-brand-primary sm:text-4xl">
        {current.label}
      </h1>
      {visit.facility && <p className="mt-2 text-[15px] text-brand-text/70">Sa {visit.facility.name}</p>}

      <div role="tablist" aria-label="Sa Konsulta" className="mt-5 -mx-4 flex gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:px-0">
        {TABS.map(({ key, label, icon: Icon }) => {
          const active = key === tab
          return (
            <button
              key={key}
              role="tab"
              aria-selected={active}
              type="button"
              onClick={() => go({ stage: 'konsulta', tab: key })}
              className={`flex shrink-0 items-center gap-2 rounded-full px-4 py-2.5 text-sm font-bold transition-colors ${
                active ? 'bg-brand-primary text-white' : 'bg-brand-card text-brand-text hover:bg-brand-soft'
              }`}
            >
              <Icon size={16} /> {label}
            </button>
          )
        })}
      </div>

      <div role="tabpanel" className="mt-6">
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

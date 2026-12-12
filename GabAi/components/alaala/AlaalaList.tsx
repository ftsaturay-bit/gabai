'use client'

import { ChevronRight, Search } from 'lucide-react'
import Link from 'next/link'
import { useMemo, useState } from 'react'
import { buttonClass } from '@/components/ui/Button'
import { Card, cardClass } from '@/components/ui/Card'
import { listVisits } from '@/lib/alaala'
import { useGabAiStore } from '@/lib/store'
import { useHydrated } from '@/lib/useHydrated'
import { ProfileCard } from './ProfileCard'

const dateFmt = new Intl.DateTimeFormat('fil-PH', { dateStyle: 'medium' })

export function AlaalaList() {
  const hydrated = useHydrated()
  const visits = useGabAiStore((s) => s.visits)
  const activeId = useGabAiStore((s) => s.activeVisitId)
  const [query, setQuery] = useState('')
  const all = useMemo(() => listVisits(visits, ''), [visits])
  const shown = useMemo(() => listVisits(visits, query), [visits, query])
  const active = all.filter((v) => v.status !== 'tapos').length

  return (
    <main className="mx-auto w-full max-w-7xl px-4 pt-6 pb-10 sm:px-6 sm:pt-10">
      <h1 className="font-heading text-3xl font-extrabold leading-[1.1] tracking-tight text-brand-primary sm:text-[2.6rem]">Alaala Ko</h1>
      <p className="mt-2 text-[15px] text-brand-text/70">Lahat ng bisita mo, naka-save sa device na ito lang.</p>

      {!hydrated ? (
        <div className="mt-6 h-40 animate-pulse rounded-2xl bg-brand-line" aria-busy="true" />
      ) : (
        <div className="mt-6 lg:grid lg:grid-cols-[380px_minmax(0,1fr)] lg:items-start lg:gap-8">
          <div className="lg:sticky lg:top-24">
            <ProfileCard />

          <div className="mt-4 grid grid-cols-2 gap-3">
            <Card className="p-4">
              <p className="font-heading text-3xl font-extrabold text-brand-primary">{all.length}</p>
              <p className="text-sm text-brand-text/70">Lahat ng bisita</p>
            </Card>
            <Card className="p-4">
              <p className="font-heading text-3xl font-extrabold text-brand-primary">{active}</p>
              <p className="text-sm text-brand-text/70">Hindi pa tapos</p>
            </Card>
          </div>
          </div>

          <div className="mt-6 lg:mt-0">

          {all.length === 0 ? (
            <Card className="text-center">
              <p className="text-brand-text/75">Wala ka pang bisita.</p>
              <Link href="/visit" className={buttonClass('primary', 'mt-4')}>
                Simulan ang unang bisita
              </Link>
            </Card>
          ) : (
            <>
              <div className="relative">
                <Search size={18} className="absolute top-1/2 left-4 -translate-y-1/2 text-brand-text/45" />
                <input
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Hanapin: sakit, ospital, gamot"
                  aria-label="Hanapin sa mga bisita"
                  className="min-h-12 w-full rounded-full border border-transparent bg-brand-surface pr-4 pl-11 text-[15px] shadow-card outline-none focus:border-brand-primary"
                />
              </div>
              <ul className="mt-4 grid gap-2 xl:grid-cols-2">
                {shown.map((v) => {
                  const current = v.id === activeId && v.status !== 'tapos'
                  return (
                    <li key={v.id}>
                      <Link
                        href={current ? '/visit' : `/alaala/${v.id}`}
                        className={`flex items-center gap-3 p-4 ${cardClass({ interactive: true })}`}
                      >
                        <div className="min-w-0 flex-1">
                          <p className="truncate font-bold">{v.need.text || 'Walang nakasulat na kailangan'}</p>
                          <p className="truncate text-sm text-brand-text/65">
                            {dateFmt.format(new Date(v.createdAt))}
                            {v.facility && ` · ${v.facility.name}`}
                          </p>
                        </div>
                        {v.status !== 'tapos' && (
                          <span className="shrink-0 rounded-full bg-brand-warning/15 px-2.5 py-1 text-[11px] font-bold text-brand-warning">
                            {current ? 'Kasalukuyan' : 'Hindi tapos'}
                          </span>
                        )}
                        <ChevronRight size={18} className="shrink-0 text-brand-text/40" />
                      </Link>
                    </li>
                  )
                })}
                {shown.length === 0 && <p className="py-6 text-center xl:col-span-2 text-sm text-brand-text/60">Walang tugma sa “{query}”.</p>}
              </ul>
            </>
          )}
          </div>
        </div>
      )}
    </main>
  )
}

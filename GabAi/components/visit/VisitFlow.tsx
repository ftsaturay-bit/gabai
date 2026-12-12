'use client'

import { useRouter, useSearchParams } from 'next/navigation'
import { useCallback, useEffect } from 'react'
import { useGabAiStore } from '@/lib/store'
import { useHydrated } from '@/lib/useHydrated'
import { parseVisitLocation, visitHref, type VisitLocation } from '@/lib/visitNav'
import { NewVisitButton } from './NewVisitButton'
import { StageProgress } from './StageProgress'
import { StageSwitch } from './StageSwitch'

export function VisitFlow() {
  const hydrated = useHydrated()
  const params = useSearchParams()
  const router = useRouter()
  const visit = useGabAiStore((s) => s.visits.find((v) => v.id === s.activeVisitId) ?? null)
  const startVisit = useGabAiStore((s) => s.startVisit)

  useEffect(() => {
    if (!hydrated) return
    // Read fresh state so a double-run effect (React strict mode) can't start two visits.
    const current = useGabAiStore.getState().getActiveVisit()
    if (!current || current.status === 'tapos') startVisit()
  }, [hydrated, visit, startVisit])

  const go = useCallback(
    (loc: VisitLocation) => {
      router.push(visitHref(loc))
      window.scrollTo({ top: 0, behavior: 'smooth' })
    },
    [router],
  )

  if (!hydrated || !visit) return <VisitSkeleton />

  const loc = parseVisitLocation(params, visit.status)

  return (
    <main className="mx-auto w-full max-w-7xl px-4 pt-6 pb-10 sm:px-6 lg:pt-8">
      <div className="mb-6 flex flex-col-reverse gap-4 lg:flex-row lg:items-start lg:gap-8">
        <div className="min-w-0 flex-1">
          <StageProgress loc={loc} onStage={go} />
        </div>
        <div className="self-end lg:self-start">
          <NewVisitButton visit={visit} />
        </div>
      </div>
      <div key={visitHref(loc)}>
        <StageSwitch loc={loc} visit={visit} go={go} />
      </div>
    </main>
  )
}

export function VisitSkeleton() {
  return (
    <main className="mx-auto w-full max-w-7xl px-4 pt-10 sm:px-6" aria-busy="true">
      <div className="h-2 w-full animate-pulse rounded-full bg-brand-line" />
      <div className="mt-10 h-10 w-2/3 animate-pulse rounded-xl bg-brand-line" />
      <div className="mt-6 h-40 w-full animate-pulse rounded-2xl bg-brand-line" />
    </main>
  )
}

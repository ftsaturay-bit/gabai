'use client'

import { ArrowLeft, Star, Trash2 } from 'lucide-react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useRef } from 'react'
import { Button } from '@/components/ui/Button'
import { Card, SectionLabel } from '@/components/ui/Card'
import { Buod } from '@/components/visit/pag-uwi/Buod'
import { useGabAiStore } from '@/lib/store'
import { useHydrated } from '@/lib/useHydrated'

const FEELING: Record<string, string> = { improving: 'Gumagaling', same: 'Ganoon pa rin', worse: 'Lumalala' }

export function AlaalaDetail({ id }: { id: string }) {
  const hydrated = useHydrated()
  const router = useRouter()
  const visit = useGabAiStore((s) => s.visits.find((v) => v.id === id) ?? null)
  const discardVisit = useGabAiStore((s) => s.discardVisit)
  const dialog = useRef<HTMLDialogElement>(null)

  const back = (
    <Link href="/alaala" className="inline-flex items-center gap-1.5 text-sm font-bold text-brand-primary">
      <ArrowLeft size={16} /> Alaala Ko
    </Link>
  )

  if (!hydrated) {
    return (
      <main className="mx-auto w-full max-w-4xl px-4 pt-10 sm:px-6" aria-busy="true">
        <div className="h-40 animate-pulse rounded-2xl bg-brand-line" />
      </main>
    )
  }

  if (!visit) {
    return (
      <main className="mx-auto w-full max-w-4xl px-4 pt-10 sm:px-6">
        {back}
        <p className="mt-6 text-[15px]">Hindi makita ang bisitang ito.</p>
      </main>
    )
  }

  return (
    <main className="mx-auto w-full max-w-4xl px-4 pt-6 pb-10 sm:px-6 sm:pt-10">
      {back}
      <h1 className="mt-3 mb-5 font-heading text-3xl font-extrabold leading-[1.1] tracking-tight text-brand-primary sm:text-[2.6rem]">Buod ng Bisita</h1>
      <Buod visit={visit} />

      {visit.followUp && (
        <Card className="mt-4">
          <SectionLabel>Kumusta Ka Na? · {FEELING[visit.followUp.status]}</SectionLabel>
          <p className="text-[15px]">{visit.followUp.message}</p>
          {visit.followUp.recommendedAction && (
            <p className="mt-2 text-[15px] font-semibold text-brand-primary">{visit.followUp.recommendedAction}</p>
          )}
        </Card>
      )}

      {visit.feedback && (
        <Card className="mt-4">
          <SectionLabel>Ang karanasan ko</SectionLabel>
          <p className="flex items-center gap-1" aria-label={`${visit.feedback.rating} sa 5`}>
            {[1, 2, 3, 4, 5].map((n) => (
              <Star
                key={n}
                size={18}
                className={n <= visit.feedback!.rating ? 'fill-brand-warning text-brand-warning' : 'text-brand-line'}
              />
            ))}
          </p>
          <p className="mt-2 text-sm text-brand-text/75">
            {visit.feedback.waitTime && `Hintay: ${visit.feedback.waitTime} · `}
            Natulungan ng doktor: {visit.feedback.doctorHelpful ? 'Oo' : 'Hindi'}
            {visit.feedback.turnedAway && ' · Pinauwi nang hindi natingnan'}
          </p>
        </Card>
      )}

      <div className="mt-8 flex justify-end border-t border-brand-line pt-5">
        <Button variant="danger" onClick={() => dialog.current?.showModal()}>
          <Trash2 size={16} /> Burahin
        </Button>
      </div>

      <dialog
        ref={dialog}
        className="m-auto w-[min(92vw,420px)] rounded-2xl bg-brand-surface p-6 text-brand-text shadow-card-hover backdrop:bg-black/40"
      >
        <p className="font-heading text-lg font-bold">Burahin ang bisitang ito?</p>
        <p className="mt-1 text-sm text-brand-text/70">Hindi na ito maibabalik.</p>
        <div className="mt-5 flex justify-end gap-2">
          <Button variant="ghost" onClick={() => dialog.current?.close()}>
            Kanselahin
          </Button>
          <Button
            variant="danger"
            onClick={() => {
              dialog.current?.close()
              router.push('/alaala')
              discardVisit(visit.id)
            }}
          >
            Burahin
          </Button>
        </div>
      </dialog>
    </main>
  )
}

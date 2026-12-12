'use client'

import { Plus } from 'lucide-react'
import { useRouter } from 'next/navigation'
import { useRef } from 'react'
import { Button } from '@/components/ui/Button'
import { useGabAiStore } from '@/lib/store'
import type { Visit } from '@/lib/visit'
import { visitHref } from '@/lib/visitNav'

/** Starts a fresh visit; asks first when the current one isn't finished. */
export function NewVisitButton({ visit }: { visit: Visit }) {
  const router = useRouter()
  const dialog = useRef<HTMLDialogElement>(null)
  const { startVisit, finishVisit, discardVisit } = useGabAiStore()

  const begin = (closeCurrent: (id: string) => void) => {
    closeCurrent(visit.id)
    startVisit()
    dialog.current?.close()
    router.push(visitHref({ stage: 'paghahanda', step: 'kailangan' }))
  }

  const hasProgress = visit.need.text || visit.facility

  return (
    <>
      <Button
        variant="ghost"
        className="min-h-9 px-3.5 py-1.5 text-xs"
        onClick={() => (hasProgress ? dialog.current?.showModal() : undefined)}
        disabled={!hasProgress}
      >
        <Plus size={14} /> Bagong Bisita
      </Button>
      <dialog
        ref={dialog}
        className="m-auto w-[min(92vw,420px)] rounded-2xl bg-brand-surface p-6 shadow-card-hover text-brand-text backdrop:bg-black/40"
      >
        <h2 className="font-heading text-xl font-bold text-brand-primary">Tapusin o itapon ang kasalukuyang bisita?</h2>
        <p className="mt-2 text-sm text-brand-text/75">
          Kapag tinapos, makikita pa rin ito sa Alaala Ko. Kapag itinapon, mabubura ito.
        </p>
        <div className="mt-6 flex flex-col gap-2 sm:flex-row-reverse">
          <Button onClick={() => begin(finishVisit)}>Tapusin</Button>
          <Button variant="danger" onClick={() => begin(discardVisit)}>
            Itapon
          </Button>
          <Button variant="ghost" onClick={() => dialog.current?.close()}>
            Kanselahin
          </Button>
        </div>
      </dialog>
    </>
  )
}

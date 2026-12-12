import { Suspense } from 'react'
import { VisitFlow, VisitSkeleton } from '@/components/visit/VisitFlow'

export const metadata = { title: 'Bisita — GabAI' }

export default function VisitPage() {
  return (
    <Suspense fallback={<VisitSkeleton />}>
      <VisitFlow />
    </Suspense>
  )
}

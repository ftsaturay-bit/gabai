import { connection } from 'next/server'
import { Suspense } from 'react'
import { VisitFlow, VisitSkeleton } from '@/components/visit/VisitFlow'

export const metadata = { title: 'Bisita — GabAI' }

export default async function VisitPage() {
  await connection()
  return (
    <Suspense fallback={<VisitSkeleton />}>
      <VisitFlow />
    </Suspense>
  )
}

import type { Metadata } from 'next'
import { AlaalaDetail } from '@/components/alaala/AlaalaDetail'

export const metadata: Metadata = { title: 'Bisita — Alaala Ko — GabAI' }

export default async function AlaalaVisitPage({ params }: PageProps<'/alaala/[id]'>) {
  const { id } = await params
  return <AlaalaDetail id={id} />
}

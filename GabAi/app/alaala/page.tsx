import type { Metadata } from 'next'
import { AlaalaList } from '@/components/alaala/AlaalaList'

export const metadata: Metadata = { title: 'Alaala Ko — GabAI' }

export default function AlaalaPage() {
  return <AlaalaList />
}

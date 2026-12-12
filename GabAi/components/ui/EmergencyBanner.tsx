import Link from 'next/link'
import { Siren } from 'lucide-react'

export function EmergencyBanner() {
  return (
    <div role="alert" className="mb-6 flex items-start gap-3 rounded-2xl bg-brand-danger p-4 text-white">
      <Siren size={22} className="mt-0.5 shrink-0" />
      <div className="flex-1 text-sm">
        <p className="font-bold">Mukhang kailangan mo ng agarang tulong.</p>
        <p className="opacity-90">Pumunta sa pinakamalapit na ER o tumawag sa 911.</p>
      </div>
      <Link href="/emergency" className="shrink-0 rounded-full bg-white px-4 py-2 text-xs font-bold text-brand-danger">
        Emergency
      </Link>
    </div>
  )
}

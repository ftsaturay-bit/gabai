import { Phone, Siren } from 'lucide-react'
import type { Metadata } from 'next'
import { cardClass } from '@/components/ui/Card'

export const metadata: Metadata = { title: 'Emergency — GabAI' }

const HOTLINES = [
  { name: 'Emergency Hotline', number: '911', note: 'Ambulansya, bumbero, pulis — 24/7' },
  { name: 'Philippine Red Cross', number: '143', note: 'Medikal na emergency at sakuna' },
  { name: 'DOH Hotline', number: '1555', note: 'Tanong sa kalusugan at referral' },
]

export default function EmergencyPage() {
  return (
    <main className="mx-auto w-full max-w-xl px-4 pt-6 pb-10 sm:px-6 sm:pt-12">
      <div className="flex items-center gap-3 text-brand-danger">
        <Siren size={28} />
        <h1 className="font-heading text-3xl font-extrabold leading-[1.1] tracking-tight sm:text-[2.6rem]">Emergency</h1>
      </div>
      <p className="mt-3 rounded-2xl bg-brand-danger/10 p-4 text-[15px] font-semibold text-brand-danger">
        Kung buhay ang nakataya, tumawag agad sa 911.
      </p>
      <ul className="mt-6 space-y-3">
        {HOTLINES.map((h) => (
          <li key={h.number}>
            <a
              href={`tel:${h.number}`}
              className={`flex items-center gap-4 p-4 ${cardClass({ interactive: true })}`}
            >
              <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-brand-danger text-white">
                <Phone size={22} />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block font-bold">{h.name}</span>
                <span className="block text-sm text-brand-text/65">{h.note}</span>
              </span>
              <span className="font-heading text-2xl font-extrabold text-brand-danger">{h.number}</span>
            </a>
          </li>
        ))}
      </ul>
    </main>
  )
}

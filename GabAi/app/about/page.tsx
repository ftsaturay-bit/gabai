import type { Metadata } from 'next'
import { Card } from '@/components/ui/Card'

export const metadata: Metadata = { title: 'Tungkol sa GabAI' }

const STACK = [
  { name: 'Gemini 2.5 Flash', text: 'Nag-uuri ng pangangailangan, nagpapaliwanag ng karapatan, nag-aayos ng bilin ng doktor, at nagbabasa ng resulta.' },
  { name: 'Sa device lang', text: 'Ang Alaala Ko ay naka-save sa iyong telepono. Walang account at walang server na nagtatago ng datos mo.' },
  { name: 'Next.js at OpenStreetMap', text: 'Magaan para sa mabagal na internet. Ruta at pamasahe batay sa OSRM at LTFRB fare matrix.' },
]

export default function AboutPage() {
  return (
    <main className="mx-auto w-full max-w-4xl px-4 pt-6 pb-10 sm:px-6 sm:pt-12">
      <p className="text-xs font-bold tracking-wide text-brand-text/55 uppercase">Tungkol sa amin</p>
      <h1 className="mt-1 font-heading text-3xl font-extrabold leading-[1.1] tracking-tight text-brand-primary sm:text-[2.6rem]">Gabay + AI = GabAI</h1>
      <Card className="mt-6">
        <p className="text-[15px] leading-relaxed">
          Walang Pilipino ang dapat mawalan ng isang araw na sahod dahil walang mapa ang sistema. Hindi wala ang pampublikong
          kalusugan sa Pilipinas — isa itong maze. Maraming pasukan, walang gabay sa pasyente, walang listahan ng dokumento, at
          walang alaala sa pagitan ng mga bisita. Ang GabAI ang mapang iyon.
        </p>
      </Card>
      <div className="mt-6 grid gap-3 sm:grid-cols-3">
        {STACK.map((s) => (
          <Card key={s.name}>
            <h2 className="font-heading text-lg font-bold text-brand-primary">{s.name}</h2>
            <p className="mt-1 text-sm text-brand-text/75">{s.text}</p>
          </Card>
        ))}
      </div>
    </main>
  )
}

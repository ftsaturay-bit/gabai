import { ClipboardList, Home, Stethoscope } from 'lucide-react'
import { cardClass } from '@/components/ui/Card'
import { STEPS } from '@/lib/landing'
import { Reveal } from './Reveal'

const ICONS = { Paghahanda: ClipboardList, 'Sa Konsulta': Stethoscope, 'Pag-uwi': Home } as const

export function Steps() {
  return (
    <section id="paano" className="mx-auto w-full max-w-7xl scroll-mt-24 px-4 py-16 sm:px-6 lg:py-24">
      <Reveal>
        <p className="text-xs font-bold tracking-wide text-brand-gold-ink uppercase">Paano ito gumagana</p>
        <h2 className="mt-2 font-heading text-3xl leading-[1.1] font-extrabold tracking-tight text-brand-primary sm:text-[2.6rem]">
          Ang bisita mo, hakbang-hakbang
        </h2>
      </Reveal>
      <div className="relative mt-10">
        <div aria-hidden className="absolute top-6 right-[16%] left-[16%] hidden h-0.5 bg-brand-primary/15 md:block" />
        <ol className="grid gap-6 md:grid-cols-3">
          {STEPS.map((s, i) => {
            const Icon = ICONS[s.title]
            return (
              <li key={s.title}>
                <Reveal delay={i * 0.1} className="flex flex-col items-center text-center md:items-stretch md:text-left">
                  <span className="relative z-10 mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-brand-primary font-heading text-lg font-extrabold text-white shadow-card">
                    {i + 1}
                  </span>
                  <div className={`mt-4 flex-1 p-6 ${cardClass()}`}>
                    <span className="mx-auto flex h-10 w-10 items-center justify-center rounded-xl bg-brand-soft text-brand-primary md:mx-0">
                      <Icon size={20} />
                    </span>
                    <h3 className="mt-3 font-heading text-xl font-bold text-brand-primary">{s.title}</h3>
                    <p className="mt-1 text-[15px] text-brand-text/75">{s.example}</p>
                  </div>
                </Reveal>
              </li>
            )
          })}
        </ol>
      </div>
    </section>
  )
}

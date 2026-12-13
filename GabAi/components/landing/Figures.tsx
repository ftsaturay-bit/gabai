import { FIGURES } from '@/lib/landing'
import { Reveal } from './Reveal'

export function Figures() {
  return (
    <section className="mt-16 bg-brand-primary text-white lg:mt-24">
      <div className="mx-auto w-full max-w-7xl px-4 py-16 sm:px-6 lg:py-24">
        <Reveal>
          <p className="text-xs font-bold tracking-wide text-brand-gold-light uppercase">Bakit ito mahalaga</p>
          <h2 className="mt-2 max-w-2xl font-heading text-3xl leading-[1.1] font-extrabold tracking-tight sm:text-[2.6rem]">
            Mahal ang magkasakit, at mahirap intindihin ang sistema.
          </h2>
        </Reveal>
        <div className="mt-10 grid gap-10 md:grid-cols-2">
          {FIGURES.map((f, i) => (
            <Reveal key={f.value} delay={i * 0.1}>
              <p className="font-heading text-6xl font-extrabold text-brand-warning sm:text-7xl">{f.value}</p>
              <p className="mt-2 max-w-sm text-lg text-white/90">{f.label}</p>
              <a
                href={f.url}
                target="_blank"
                rel="noreferrer"
                className="mt-3 inline-block text-sm text-white/60 underline underline-offset-4 hover:text-white"
              >
                Pinagmulan: {f.source}
              </a>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  )
}

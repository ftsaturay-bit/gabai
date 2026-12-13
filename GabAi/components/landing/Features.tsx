import { FEATURES } from '@/lib/landing'
import { PhoneFrame } from './PhoneFrame'
import { Reveal } from './Reveal'

export function Features() {
  return (
    <section className="mx-auto w-full max-w-7xl px-4 pb-8 sm:px-6">
      <Reveal>
        <p className="text-xs font-bold tracking-wide text-brand-gold-ink uppercase">Ang makikita mo</p>
        <h2 className="mt-2 font-heading text-3xl leading-[1.1] font-extrabold tracking-tight text-brand-primary sm:text-[2.6rem]">
          Totoong gabay, hindi lang payo
        </h2>
      </Reveal>
      <div className="mt-10 space-y-8 lg:space-y-16">
        {FEATURES.map((f, i) => (
          <Reveal key={f.title} className="grid items-center gap-6 lg:grid-cols-2 lg:gap-16">
            <div className={`flex justify-center rounded-3xl bg-brand-primary/[0.05] px-6 py-10 ${i % 2 ? 'lg:order-2' : ''}`}>
              <PhoneFrame src={f.image} alt={f.alt} className="max-w-[220px] sm:max-w-[260px]" />
            </div>
            <div className="max-w-md">
              <span className="font-heading text-sm font-extrabold text-brand-gold-ink">0{i + 1}</span>
              <h3 className="mt-1 font-heading text-2xl font-extrabold tracking-tight text-brand-primary sm:text-3xl">{f.title}</h3>
              <p className="mt-3 text-base text-brand-text/75 sm:text-lg">{f.body}</p>
            </div>
          </Reveal>
        ))}
      </div>
    </section>
  )
}

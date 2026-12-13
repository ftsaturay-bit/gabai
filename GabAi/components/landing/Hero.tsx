import { ArrowRight, Phone } from 'lucide-react'
import Link from 'next/link'
import { buttonClass } from '@/components/ui/Button'
import { HERO_IMAGE, HOTLINES } from '@/lib/landing'
import { PhoneFrame } from './PhoneFrame'

// Words blur in with a CSS animation, so the headline paints before JavaScript loads.
function HeroLine({ words, start, className = '' }: { words: string[]; start: number; className?: string }) {
  return (
    <span className={`block ${className}`}>
      {words.map((w, i) => (
        <span key={w} className="hero-word mr-[0.25em] last:mr-0" style={{ animationDelay: `${(start + i) * 120}ms` }}>
          {w}
        </span>
      ))}
    </span>
  )
}

export function Hero({ href }: { href: string }) {
  return (
    <section className="relative overflow-hidden">
      <div className="mx-auto grid w-full max-w-7xl items-center gap-10 px-4 pt-8 pb-14 sm:px-6 lg:grid-cols-[1.1fr_0.9fr] lg:pt-16 lg:pb-24">
        <div>
          <span className="inline-flex rounded-full bg-brand-warning/15 px-3 py-1 text-xs font-bold text-brand-gold-ink">
            Para sa pasyente ng pampublikong ospital
          </span>
          <div
            role="heading"
            aria-level={1}
            className="mt-4 font-heading text-[2.75rem] leading-[1.02] font-extrabold tracking-tight text-brand-primary sm:text-7xl"
          >
            <HeroLine words={['Abot-kamay', 'na']} start={0} />
            <HeroLine words={['Alagang', 'Tunay.']} start={2} className="text-brand-warning" />
          </div>
          <p className="mt-4 max-w-lg text-base text-brand-text/80 sm:mt-6 sm:text-lg">
            Gabay mo sa buong bisita sa pampublikong ospital: saan pupunta, ano ang dadalhin, ano ang sinabi ng doktor, at ano ang susunod.
          </p>
          <div className="mt-6 flex flex-wrap gap-3 sm:mt-8">
            <Link href={href} className={buttonClass('primary', 'min-h-12 px-6 text-base sm:min-h-14 sm:px-8')}>
              Simulan <ArrowRight size={18} />
            </Link>
            <a href="#paano" className={buttonClass('ghost', 'min-h-12 px-5 text-base sm:min-h-14')}>
              Paano ito gumagana
            </a>
          </div>
          <div className="mt-6 flex flex-wrap items-center gap-2 text-sm">
            <span className="font-semibold text-brand-text/70">May emergency?</span>
            {HOTLINES.map((h) => (
              <a
                key={h.number}
                href={`tel:${h.number}`}
                aria-label={`Tawagan ang ${h.name}, ${h.number}`}
                className="inline-flex min-h-11 items-center gap-1.5 rounded-full border border-brand-danger/40 bg-brand-surface px-3 font-bold text-brand-danger hover:bg-brand-danger hover:text-white"
              >
                <Phone size={14} /> {h.number}
              </a>
            ))}
          </div>
        </div>

        <div className="relative flex justify-center">
          <div
            aria-hidden
            className="absolute top-1/2 left-1/2 -z-10 h-[120%] w-[140%] -translate-x-1/2 -translate-y-1/2 bg-[radial-gradient(closest-side,color-mix(in_srgb,var(--color-brand-warning)_35%,transparent),transparent)]"
          />
          <PhoneFrame
            src={HERO_IMAGE}
            alt="GabAI sa telepono: mapa ng Maynila na may napiling Philippine General Hospital"
            preload
            tilt
            className="max-w-[220px] lg:max-w-[320px]"
          />
        </div>
      </div>
    </section>
  )
}

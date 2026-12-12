'use client'

import { ArrowRight } from 'lucide-react'
import Link from 'next/link'
import BlurText from '@/components/BlurText'
import { LogoLoop } from '@/components/LogoLoop'
import { buttonClass } from '@/components/ui/Button'
import { useGabAiStore } from '@/lib/store'
import { useHydrated } from '@/lib/useHydrated'

const PARTNER_LOGOS = [1, 2, 3, 4, 5, 6].map((n) => ({ src: `/logo${n}.png`, alt: `Partner ${n}` }))

export default function LandingPage() {
  const hydrated = useHydrated()
  const onboarded = useGabAiStore((s) => s.user?.onboardingComplete ?? false)
  const href = hydrated && onboarded ? '/visit' : '/onboarding'

  return (
    <main className="relative isolate flex min-h-[calc(100svh-10rem)] flex-col md:min-h-[calc(100svh-4rem)] overflow-hidden">
      <div
        aria-hidden
        className="absolute inset-0 -z-10 bg-[url(/landing-page-bg.png)] bg-cover bg-top opacity-40"
      />
      <div
        aria-hidden
        className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_150%_100%_at_50%_100%,var(--color-brand-bg)_40%,color-mix(in_srgb,var(--color-brand-bg)_80%,transparent)_55%,transparent_80%)]"
      />

      <section className="mx-auto flex w-full max-w-4xl flex-1 flex-col items-center justify-center px-6 py-16 text-center">
        <div role="heading" aria-level={1} className="font-heading text-5xl leading-[1.05] font-extrabold tracking-tight text-brand-primary sm:text-7xl lg:text-8xl">
          <BlurText text="Abot-kamay na" animateBy="words" delay={120} trigger="load" className="justify-center" />
          <BlurText text="Alagang Tunay." animateBy="words" delay={120} trigger="load" className="justify-center text-brand-warning" />
        </div>
        <p className="mt-6 max-w-xl text-lg text-brand-text/80">
          Gabay mo sa buong bisita sa pampublikong ospital: saan pupunta, ano ang dadalhin, ano ang sinabi ng doktor, at ano ang susunod.
        </p>
        <Link href={href} className={buttonClass('primary', 'mt-10 min-h-14 px-8 text-base')}>
          Simulan <ArrowRight size={18} />
        </Link>
      </section>

      <div className="pb-6 text-brand-primary opacity-60">
        <LogoLoop
          logos={PARTNER_LOGOS}
          speed={60}
          direction="left"
          logoHeight={32}
          gap={60}
          fadeOut
          fadeOutColor="#f2ecdc"
          ariaLabel="Mga katuwang"
        />
      </div>
    </main>
  )
}

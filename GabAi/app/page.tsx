'use client'

import { LogoLoop } from '@/components/LogoLoop'
import { Closing } from '@/components/landing/Closing'
import { Features } from '@/components/landing/Features'
import { Figures } from '@/components/landing/Figures'
import { Hero } from '@/components/landing/Hero'
import { Steps } from '@/components/landing/Steps'
import { useGabAiStore } from '@/lib/store'
import { useHydrated } from '@/lib/useHydrated'

const PARTNER_LOGOS = [1, 2, 3, 4, 5, 6].map((n) => ({ src: `/logo${n}.png`, alt: `Partner ${n}` }))

export default function LandingPage() {
  const hydrated = useHydrated()
  const onboarded = useGabAiStore((s) => s.user?.onboardingComplete ?? false)
  const href = hydrated && onboarded ? '/visit' : '/onboarding'

  return (
    <main>
      <Hero href={href} />
      <Steps />
      <Features />
      <Figures />
      <section aria-label="Mga katuwang" className="py-12 text-brand-primary opacity-60">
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
      </section>
      <Closing href={href} />
    </main>
  )
}

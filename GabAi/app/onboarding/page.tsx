'use client'

import { useRouter } from 'next/navigation'
import { useState } from 'react'
import { StepShell } from '@/components/ui/StepShell'
import { CITIES, PHILHEALTH_LABELS } from '@/lib/profile'
import { getOrCreateUserId, useGabAiStore, type UserProfile } from '@/lib/store'

const PHILHEALTH_HINT: Record<UserProfile['philHealth'], string> = {
  yes: 'Miyembro ako ng PhilHealth',
  no: 'Wala akong PhilHealth',
  'not-sure': 'Hindi ko alam kung miyembro ako',
}

function Choice({ active, onClick, title, hint }: { active: boolean; onClick: () => void; title: string; hint?: string }) {
  return (
    <button
      type="button"
      role="radio"
      aria-checked={active}
      onClick={onClick}
      className={`w-full rounded-2xl border p-4 text-left transition-colors ${
        active ? 'border-brand-primary bg-brand-soft' : 'border-brand-line bg-brand-card hover:bg-brand-soft/60'
      }`}
    >
      <span className="block font-bold">{title}</span>
      {hint && <span className="block text-sm text-brand-text/65">{hint}</span>}
    </button>
  )
}

export default function OnboardingPage() {
  const router = useRouter()
  const setUser = useGabAiStore((s) => s.setUser)
  const [step, setStep] = useState<1 | 2>(1)
  const [city, setCity] = useState('')
  const [philHealth, setPhilHealth] = useState<UserProfile['philHealth'] | null>(null)

  const finish = () => {
    if (!philHealth) return
    setUser({ id: getOrCreateUserId(), city, philHealth, language: 'taglish', onboardingComplete: true })
    router.push('/visit')
  }

  return (
    <main className="mx-auto w-full max-w-xl px-4 pt-6 pb-10 sm:px-6 sm:pt-12">
      <p className="mb-2 text-xs font-semibold text-brand-text/55">Hakbang {step} sa 2</p>
      {step === 1 ? (
        <StepShell
          title="Saan ka nakatira?"
          subtitle="Para mahanap namin ang mga pasilidad na malapit sa iyo."
          onNext={() => setStep(2)}
          nextDisabled={!city}
        >
          <div role="radiogroup" aria-label="Lungsod" className="grid grid-cols-2 gap-2">
            {CITIES.map((c) => (
              <Choice key={c} active={city === c} onClick={() => setCity(c)} title={c} />
            ))}
          </div>
        </StepShell>
      ) : (
        <StepShell
          title="May PhilHealth ka ba?"
          subtitle="Para malaman kung anong libreng serbisyo ang puwede sa iyo."
          onBack={() => setStep(1)}
          onNext={finish}
          nextDisabled={!philHealth}
          nextLabel="Simulan ang GabAI"
        >
          <div role="radiogroup" aria-label="PhilHealth" className="space-y-2">
            {(Object.keys(PHILHEALTH_LABELS) as UserProfile['philHealth'][]).map((k) => (
              <Choice key={k} active={philHealth === k} onClick={() => setPhilHealth(k)} title={PHILHEALTH_LABELS[k]} hint={PHILHEALTH_HINT[k]} />
            ))}
          </div>
        </StepShell>
      )}
    </main>
  )
}

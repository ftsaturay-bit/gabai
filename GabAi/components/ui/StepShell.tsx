import { ArrowLeft, ArrowRight } from 'lucide-react'
import { Button } from './Button'

export function StepShell({
  title,
  subtitle,
  children,
  onBack,
  onNext,
  nextLabel = 'Susunod',
  nextDisabled,
}: {
  title: string
  subtitle?: string
  children: React.ReactNode
  onBack?: () => void
  onNext?: () => void
  nextLabel?: string
  nextDisabled?: boolean
}) {
  return (
    <section className="animate-[stepIn_260ms_ease-out]">
      <h1 className="font-heading text-3xl font-extrabold leading-[1.1] tracking-tight text-brand-primary sm:text-[2.6rem]">{title}</h1>
      {subtitle && <p className="mt-2 max-w-2xl text-[15px] text-brand-text/70">{subtitle}</p>}
      <div className="mt-6">{children}</div>
      {(onBack || onNext) && (
        <div className="mt-8 flex items-center justify-between gap-3 border-t border-brand-line pt-5">
          {onBack ? (
            <Button variant="ghost" onClick={onBack}>
              <ArrowLeft size={16} /> Bumalik
            </Button>
          ) : (
            <span />
          )}
          {onNext && (
            <Button onClick={onNext} disabled={nextDisabled}>
              {nextLabel} <ArrowRight size={16} />
            </Button>
          )}
        </div>
      )}
    </section>
  )
}

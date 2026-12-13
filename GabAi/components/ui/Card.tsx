import type { HTMLAttributes } from 'react'

export type CardOptions = {
  /** Clickable: lifts slightly on hover. */
  interactive?: boolean
  /** Chosen item: maroon outline. */
  selected?: boolean
  /** surface = white card with shadow; cream = item nested inside a white card. */
  tone?: 'surface' | 'cream' | 'success'
}

/** Card look as a class string, for buttons and links that should look like cards. */
export function cardClass({ interactive, selected, tone = 'surface' }: CardOptions = {}): string {
  return [
    'rounded-2xl',
    // One background only: when two bg-* classes meet, CSS order (not class order) picks the winner.
    selected
      ? 'bg-brand-selected shadow-card outline-2 outline-solid outline-brand-primary'
      : tone === 'surface'
        ? 'bg-brand-surface shadow-card'
        : tone === 'success'
          ? 'bg-brand-success/10 outline outline-brand-success/30'
          : 'border border-brand-line bg-brand-bg',
    interactive &&
      'cursor-pointer transition-shadow motion-safe:transition-[box-shadow,transform] hover:shadow-card-hover motion-safe:hover:-translate-y-px',
  ]
    .filter(Boolean)
    .join(' ')
}

export function Card({ interactive, selected, tone, className = '', ...props }: HTMLAttributes<HTMLDivElement> & CardOptions) {
  return <div className={`${cardClass({ interactive, selected, tone })} p-5 ${className}`} {...props} />
}

export function SectionLabel({ children }: { children: React.ReactNode }) {
  return <p className="mb-1 text-[11px] font-bold uppercase tracking-[0.14em] text-brand-text/55">{children}</p>
}

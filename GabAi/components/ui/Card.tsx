import type { HTMLAttributes } from 'react'

export function Card({ className = '', ...props }: HTMLAttributes<HTMLDivElement>) {
  return <div className={`rounded-2xl border border-brand-line bg-brand-card p-5 ${className}`} {...props} />
}

export function SectionLabel({ children }: { children: React.ReactNode }) {
  return <p className="mb-1 text-[11px] font-bold uppercase tracking-[0.14em] text-brand-text/55">{children}</p>
}

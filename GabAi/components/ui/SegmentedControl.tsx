'use client'

import { useEffect, useRef } from 'react'

/** A pill track of options with a white thumb on the chosen one. Scrolls sideways (no scrollbar) when narrow. */
export function SegmentedControl<T extends string>({
  options,
  value,
  onChange,
  ariaLabel,
  role = 'buttons',
  className = '',
}: {
  options: { value: T; label: React.ReactNode }[]
  value: T
  onChange: (v: T) => void
  ariaLabel: string
  role?: 'tabs' | 'buttons'
  className?: string
}) {
  const tabs = role === 'tabs'
  const track = useRef<HTMLDivElement>(null)

  // Keep the chosen option visible when the row is wider than the screen.
  useEffect(() => {
    const row = track.current
    const active = row?.querySelector<HTMLElement>('[data-active="true"]')
    if (!row || !active) return
    const offset = active.getBoundingClientRect().left - row.getBoundingClientRect().left + row.scrollLeft
    const left = offset - (row.clientWidth - active.offsetWidth) / 2
    row.scrollTo({ left: Math.max(0, left) })
  }, [value])
  return (
    <div
      ref={track}
      role={tabs ? 'tablist' : 'group'}
      aria-label={ariaLabel}
      className={`no-scrollbar fade-x flex max-w-full overflow-x-auto ${className}`}
    >
      <div className="flex shrink-0 gap-1 rounded-full bg-brand-primary/[0.07] p-1">
        {options.map((o) => {
          const active = o.value === value
          return (
            <button
              key={o.value}
              type="button"
              role={tabs ? 'tab' : undefined}
              aria-selected={tabs ? active : undefined}
              aria-pressed={tabs ? undefined : active}
              data-active={active}
              onClick={() => onChange(o.value)}
              className={`flex min-h-10 shrink-0 items-center gap-1.5 rounded-full px-3 text-[13px] font-bold whitespace-nowrap transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-primary ${
                active ? 'bg-brand-surface text-brand-primary shadow-card' : 'text-brand-text/80 hover:text-brand-text'
              }`}
            >
              {o.label}
            </button>
          )
        })}
      </div>
    </div>
  )
}

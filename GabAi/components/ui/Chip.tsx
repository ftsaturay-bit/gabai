export function Chip({
  active,
  onClick,
  children,
}: {
  active: boolean
  onClick: () => void
  children: React.ReactNode
}) {
  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={onClick}
      className={`min-h-9 shrink-0 rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-colors ${
        active
          ? 'border-brand-primary bg-brand-primary text-white shadow-card'
          : 'border-transparent bg-brand-surface text-brand-text shadow-card hover:border-brand-primary/30'
      }`}
    >
      {children}
    </button>
  )
}

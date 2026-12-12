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
          ? 'border-brand-primary bg-brand-primary text-white'
          : 'border-brand-line bg-brand-card text-brand-text hover:border-brand-primary/40'
      }`}
    >
      {children}
    </button>
  )
}

import { Check } from 'lucide-react'
import { PAGHAHANDA_STEPS, STAGES, STAGE_LABELS, type VisitLocation } from '@/lib/visitNav'

export function StageProgress({ loc, onStage }: { loc: VisitLocation; onStage: (stage: VisitLocation) => void }) {
  const current = STAGES.indexOf(loc.stage)
  const targets: VisitLocation[] = [
    { stage: 'paghahanda', step: 'kailangan' },
    { stage: 'konsulta', tab: 'karapatan' },
    { stage: 'pag-uwi' },
  ]
  return (
    <div className="mb-8">
      <ol className="grid grid-cols-3 gap-2">
        {STAGES.map((stage, i) => {
          const done = i < current
          const active = i === current
          return (
            <li key={stage}>
              <button
                type="button"
                onClick={() => onStage(targets[i])}
                aria-current={active ? 'step' : undefined}
                className="group w-full text-left"
              >
                <span
                  className={`block h-2 rounded-full transition-colors ${
                    active || done ? 'bg-brand-primary' : 'bg-brand-primary/10'
                  }`}
                />
                <span
                  className={`mt-2 flex items-center gap-1 text-xs font-bold sm:text-sm ${
                    active ? 'text-brand-primary' : 'text-brand-text/55 group-hover:text-brand-text'
                  }`}
                >
                  {done && <Check size={14} />}
                  {STAGE_LABELS[stage]}
                </span>
              </button>
            </li>
          )
        })}
      </ol>
      {loc.stage === 'paghahanda' && (
        <p className="mt-3 text-xs font-semibold text-brand-text/55">
          Hakbang {PAGHAHANDA_STEPS.indexOf(loc.step) + 1} sa {PAGHAHANDA_STEPS.length}
        </p>
      )}
    </div>
  )
}

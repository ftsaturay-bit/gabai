import type { Instruction, InstructionCategory } from '@/lib/visit'

const ORDER: InstructionCategory[] = ['Gamot', 'Bawal', 'Aktibidad', 'Follow-up', 'Iba pa']
const CONFIDENCE_LABEL: Record<Instruction['confidence'], { text: string; cls: string }> = {
  clear: { text: 'Malinaw', cls: 'bg-brand-success/15 text-brand-success' },
  reconstructed: { text: 'Hinulaan', cls: 'bg-brand-warning/15 text-brand-warning' },
  unclear: { text: 'Itanong ulit', cls: 'bg-brand-danger/10 text-brand-danger' },
}

export function InstructionList({ instructions }: { instructions: Instruction[] }) {
  return (
    <div className="space-y-4">
      {ORDER.filter((c) => instructions.some((i) => i.category === c)).map((cat) => (
        <div key={cat}>
          <p className="text-xs font-bold tracking-wide text-brand-primary uppercase">{cat}</p>
          <ul className="mt-1 space-y-1.5">
            {instructions
              .filter((i) => i.category === cat)
              .map((i, idx) => (
                <li key={idx} className="flex items-start justify-between gap-3 text-sm">
                  <span>{i.text}</span>
                  <span className={`shrink-0 rounded-full px-2 py-0.5 text-[11px] font-bold ${CONFIDENCE_LABEL[i.confidence].cls}`}>
                    {CONFIDENCE_LABEL[i.confidence].text}
                  </span>
                </li>
              ))}
          </ul>
        </div>
      ))}
    </div>
  )
}

import { ArrowRightCircle, Building2, CalendarDays, Stethoscope } from 'lucide-react'
import { Card, SectionLabel } from '@/components/ui/Card'
import type { Visit } from '@/lib/visit'
import { InstructionList } from '../InstructionList'

const dateFmt = new Intl.DateTimeFormat('fil-PH', { dateStyle: 'long' })

/** Read-only summary of a visit. Used in Pag-uwi and in Alaala. */
export function Buod({ visit }: { visit: Visit }) {
  const { need, facility, instructions, scans, referral } = visit
  return (
    <div className="space-y-4">
      <Card>
        <ul className="space-y-2.5 text-[15px]">
          <li className="flex gap-3">
            <CalendarDays size={18} className="mt-0.5 shrink-0 text-brand-primary" />
            {dateFmt.format(new Date(visit.createdAt))}
          </li>
          {facility && (
            <li className="flex gap-3">
              <Building2 size={18} className="mt-0.5 shrink-0 text-brand-primary" />
              {facility.name}
            </li>
          )}
          {need.text && (
            <li className="flex gap-3">
              <Stethoscope size={18} className="mt-0.5 shrink-0 text-brand-primary" />
              <span>
                {need.text}
                {need.result && need.result.title.toLowerCase() !== need.text.toLowerCase() && (
                  <span className="text-brand-text/70"> · {need.result.title}</span>
                )}
                {need.result?.department && <span className="block text-sm text-brand-text/70">{need.result.department}</span>}
              </span>
            </li>
          )}
        </ul>
      </Card>

      {referral && (
        <div className="flex gap-3 rounded-2xl border border-brand-warning/40 bg-brand-warning/10 p-4">
          <ArrowRightCircle size={20} className="mt-0.5 shrink-0 text-brand-warning" />
          <p className="text-[15px]">
            <span className="font-bold">Ni-refer ka sa {referral.specialty}.</span>
            {referral.reason && <span className="block text-sm text-brand-text/75">{referral.reason}</span>}
          </p>
        </div>
      )}

      <Card>
        <SectionLabel>Mga bilin ng doktor</SectionLabel>
        {instructions.length ? (
          <InstructionList instructions={instructions} />
        ) : (
          <p className="text-sm text-brand-text/70">Walang naka-save na bilin.</p>
        )}
      </Card>

      {scans.length > 0 && (
        <Card>
          <SectionLabel>Mga resulta</SectionLabel>
          <ul className="space-y-3">
            {scans.map((s) => (
              <li key={s.scannedAt} className="text-sm leading-relaxed">
                {s.explanation}
                {s.flags.length > 0 && (
                  <span className="mt-1 block font-semibold text-brand-danger">
                    Labas sa normal: {s.flags.map((f) => f.name).join(', ')}
                  </span>
                )}
              </li>
            ))}
          </ul>
        </Card>
      )}
    </div>
  )
}

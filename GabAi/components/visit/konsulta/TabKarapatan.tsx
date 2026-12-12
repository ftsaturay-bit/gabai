'use client'

import { Loader2, RefreshCw, Scale } from 'lucide-react'
import { useCallback, useEffect, useState } from 'react'
import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { historyForAi } from '@/lib/history'
import { useGabAiStore } from '@/lib/store'
import type { Visit } from '@/lib/visit'

const PHILHEALTH: Record<string, string> = { yes: 'member', no: 'not a member', 'not-sure': 'not sure' }

export function TabKarapatan({ visit }: { visit: Visit }) {
  const updateVisit = useGabAiStore((s) => s.updateVisit)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const load = useCallback(async () => {
    const { user, visits } = useGabAiStore.getState()
    setLoading(true)
    setError('')
    try {
      const res = await fetch('/api/gemini/rights', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          symptoms: visit.need.text || 'pangkalahatang konsulta',
          facilityLevel: visit.facility ? `${visit.facility.type} (${visit.facility.name})` : 'Hindi pa tiyak',
          philHealth: PHILHEALTH[user?.philHealth ?? 'not-sure'],
          language: user?.language ?? 'taglish',
          history: historyForAi(visits, visit.id),
        }),
      })
      const data = await res.json()
      if (!res.ok || !Array.isArray(data.rights)) throw new Error(data.error)
      updateVisit(visit.id, { rights: data.rights })
    } catch (e) {
      setError(e instanceof Error && e.message ? e.message : 'Hindi makuha ngayon. Subukan ulit.')
    } finally {
      setLoading(false)
    }
  }, [visit.id, visit.need.text, visit.facility, updateVisit])

  useEffect(() => {
    if (!visit.rights && !loading && !error) void load()
  }, [visit.rights, loading, error, load])

  return (
    <div>
      <p className="mb-4 text-[15px] text-brand-text/75">
        Mga karapatan mo bilang pasyente, batay sa iyong bisita at sa batas ng Pilipinas. Ipakita ito kung kailangan.
      </p>
      {loading && (
        <p className="flex items-center gap-2 text-sm text-brand-text/70">
          <Loader2 size={16} className="animate-spin" /> Inihahanda ang iyong mga karapatan…
        </p>
      )}
      {error && (
        <Card className="flex flex-wrap items-center justify-between gap-3">
          <p className="text-sm">{error}</p>
          <Button variant="ghost" onClick={() => void load()}>
            Subukan ulit
          </Button>
        </Card>
      )}
      {visit.rights && (
        <>
          <ul className="space-y-3">
            {visit.rights.map((r, i) => (
              <li key={i}>
                <Card>
                  <div className="flex flex-col-reverse items-start gap-2 sm:flex-row sm:justify-between sm:gap-3">
                    <p className="min-w-0 font-heading text-lg font-bold leading-snug text-brand-primary">{r.right}</p>
                    {r.article && (
                      <span className="flex max-w-full items-start gap-1 rounded-2xl bg-brand-soft px-2.5 py-1 text-[11px] font-bold text-brand-primary sm:max-w-[45%]">
                        <Scale size={12} className="mt-0.5 shrink-0" /> {r.article}
                      </span>
                    )}
                  </div>
                  <p className="mt-2 text-sm leading-relaxed text-brand-text/80">{r.how}</p>
                </Card>
              </li>
            ))}
          </ul>
          <Button variant="ghost" className="mt-4" onClick={() => void load()} disabled={loading}>
            <RefreshCw size={14} /> Kunin ulit
          </Button>
        </>
      )}
    </div>
  )
}

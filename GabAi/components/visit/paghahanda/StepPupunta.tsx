'use client'

import { Check, SlidersHorizontal } from 'lucide-react'
import { useMemo, useState } from 'react'
import { LeafletMap } from '@/components/map/LeafletMap'
import { Chip } from '@/components/ui/Chip'
import { StepShell } from '@/components/ui/StepShell'
import { SECONDARY_FILTERS, TRAVEL_SPEED_KM_PER_HR, rankFacilities, type PrimarySort, type RankedFacility } from '@/lib/facilities/rank'
import { useGabAiStore } from '@/lib/store'
import type { FacilityRef } from '@/lib/visit'
import type { StageProps } from '../StageSwitch'
import { LocationBar } from './LocationBar'

const MANILA: [number, number] = [14.5995, 120.9842]
const SORTS: { key: PrimarySort; label: string }[] = [
  { key: 'best', label: 'Pinakaangkop' },
  { key: 'nearest', label: 'Pinakamalapit' },
  { key: 'free', label: 'Libre o mura' },
]
const TYPE_LABEL = { Hospital: 'Ospital', BHC: 'Health Center', Clinic: 'Klinika' } as const

const toRef = (f: RankedFacility): FacilityRef => ({
  id: f.id,
  name: f.name,
  address: f.address,
  lat: f.lat,
  lng: f.lng,
  type: f.type,
})

export function StepPupunta({ visit, go }: StageProps) {
  const updateVisit = useGabAiStore((s) => s.updateVisit)
  const [sort, setSort] = useState<PrimarySort>(visit.need.text ? 'best' : 'nearest')
  const [filters, setFilters] = useState<string[]>([])
  const [showFilters, setShowFilters] = useState(false)
  const { location, facility } = visit

  const ranked = useMemo(
    () => (location ? rankFacilities({ origin: location, need: visit.need, sort, filters }) : []),
    [location, visit.need, sort, filters],
  )
  const shown = ranked.slice(0, 30)
  const markers = useMemo(
    () => shown.map((f) => ({ id: f.id, lat: f.lat, lng: f.lng, label: f.name, active: f.id === facility?.id })),
    [shown, facility?.id],
  )

  const setLocation = (lat: number, lng: number, label?: string) =>
    updateVisit(visit.id, { location: { lat, lng, label }, facility: null, commute: null })

  const pick = (id: string) => {
    const f = ranked.find((r) => r.id === id)
    if (f) updateVisit(visit.id, { facility: toRef(f), commute: null })
  }

  return (
    <StepShell
      title="Saan pupunta"
      subtitle="Ilagay kung saan ka manggagaling para makita ang mga pasilidad na malapit at angkop sa iyo."
      onBack={() => go({ stage: 'paghahanda', step: 'kailangan' })}
      onNext={() => go({ stage: 'paghahanda', step: 'paano' })}
      nextDisabled={!facility}
    >
      <LocationBar label={location?.label} onPick={(p) => setLocation(p.lat, p.lng, p.label)} />

      <div className="mt-5 grid grid-cols-[minmax(0,1fr)] gap-5 lg:grid-cols-[minmax(0,1fr)_380px]">
        <div className="min-w-0 lg:sticky lg:top-24 lg:self-start">
          <LeafletMap
            center={location ? [location.lat, location.lng] : MANILA}
            user={location}
            markers={markers}
            onMapClick={(lat, lng) => setLocation(lat, lng, 'Napiling lugar sa mapa')}
            onMarkerClick={pick}
            height={340}
          />
          {!location && <p className="mt-2 text-xs text-brand-text/60">Tip: i-tap ang mapa para ilagay ang lokasyon mo.</p>}
        </div>

        <div>
          {location ? (
            <>
              <div className="flex gap-2 overflow-x-auto pb-1">
                {SORTS.map((s) => (
                  <Chip key={s.key} active={sort === s.key} onClick={() => setSort(s.key)}>
                    {s.label}
                  </Chip>
                ))}
                <Chip active={showFilters || filters.length > 0} onClick={() => setShowFilters((v) => !v)}>
                  <span className="flex items-center gap-1">
                    <SlidersHorizontal size={12} /> Filter{filters.length ? ` (${filters.length})` : ''}
                  </span>
                </Chip>
              </div>
              {showFilters && (
                <div className="mt-3 flex flex-wrap gap-2">
                  {SECONDARY_FILTERS.map((f) => (
                    <Chip
                      key={f.key}
                      active={filters.includes(f.key)}
                      onClick={() => setFilters((cur) => (cur.includes(f.key) ? cur.filter((k) => k !== f.key) : [...cur, f.key]))}
                    >
                      {f.label}
                    </Chip>
                  ))}
                </div>
              )}

              <p className="mt-4 text-xs font-semibold text-brand-text/55">{ranked.length} pasilidad</p>
              {ranked.length === 0 ? (
                <p className="mt-2 rounded-2xl border border-brand-line bg-brand-card p-4 text-sm text-brand-text/75">
                  Walang tugma. Subukang tanggalin ang ilang filter o piliin ang &ldquo;Pinakamalapit&rdquo;.
                </p>
              ) : (
                <ul className="mt-2 max-h-[520px] space-y-2 overflow-y-auto pr-1">
                  {shown.map((f) => {
                    const active = f.id === facility?.id
                    return (
                      <li key={f.id}>
                        <button
                          type="button"
                          aria-pressed={active}
                          onClick={() => pick(f.id)}
                          className={`w-full rounded-2xl border-2 p-4 text-left transition-colors ${
                            active ? 'border-brand-primary bg-brand-soft' : 'border-transparent bg-brand-card hover:border-brand-line'
                          }`}
                        >
                          <div className="flex items-start justify-between gap-3">
                            <p className="font-bold leading-snug text-brand-text">{f.name}</p>
                            {active && <Check size={18} className="shrink-0 text-brand-primary" />}
                          </div>
                          <p className="mt-0.5 text-xs text-brand-text/60">{f.address}</p>
                          <p className="mt-2 text-xs font-semibold text-brand-text/80">
                            {f.distKm.toFixed(1)} km · ~{Math.max(5, Math.round((f.distKm / TRAVEL_SPEED_KM_PER_HR) * 60))} min ·{' '}
                            {TYPE_LABEL[f.type]}
                          </p>
                          <div className="mt-2 flex flex-wrap gap-1">
                            {f.hasEmergency && <Tag>24/7 ER</Tag>}
                            {f.isPhilHealthAccredited && <Tag>PhilHealth</Tag>}
                            {f.hasMalasakitCenter && <Tag>Malasakit</Tag>}
                            {f.acceptsWalkIn && <Tag>Walk-in</Tag>}
                          </div>
                        </button>
                      </li>
                    )
                  })}
                </ul>
              )}
            </>
          ) : (
            <p className="rounded-2xl border border-dashed border-brand-line p-6 text-sm text-brand-text/70">
              Ilagay muna ang lokasyon mo — mag-type sa itaas, pindutin ang GPS, o i-tap ang mapa.
            </p>
          )}
        </div>
      </div>
    </StepShell>
  )
}

function Tag({ children }: { children: React.ReactNode }) {
  return <span className="rounded-full bg-brand-soft px-2 py-0.5 text-[11px] font-semibold text-brand-primary">{children}</span>
}

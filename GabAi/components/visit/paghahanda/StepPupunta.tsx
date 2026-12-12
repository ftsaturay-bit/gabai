'use client'

import { ArrowLeft, ArrowRight, Check, SlidersHorizontal } from 'lucide-react'
import { useMemo, useState } from 'react'
import { LeafletMap } from '@/components/map/LeafletMap'
import { Button } from '@/components/ui/Button'
import { cardClass } from '@/components/ui/Card'
import { Chip } from '@/components/ui/Chip'
import { SegmentedControl } from '@/components/ui/SegmentedControl'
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

  const back = () => go({ stage: 'paghahanda', step: 'kailangan' })
  const next = () => go({ stage: 'paghahanda', step: 'paano' })

  return (
    <StepShell
      title="Saan pupunta"
      subtitle="Ilagay kung saan ka manggagaling para makita ang mga pasilidad na malapit at angkop sa iyo."
      onBack={back}
      onNext={next}
      nextDisabled={!facility}
      hideFooterOnLg
      aside={<LocationBar label={location?.label} onPick={(p) => setLocation(p.lat, p.lng, p.label)} />}
    >
      {/* Desktop: map and list share one height that fills the screen. */}
      <div className="grid grid-cols-[minmax(0,1fr)] gap-5 lg:h-[max(480px,calc(100dvh-19rem))] lg:grid-cols-[minmax(0,1fr)_440px]">
        <div className="min-w-0">
          <div className="h-[300px] lg:h-full">
            <LeafletMap
              center={location ? [location.lat, location.lng] : MANILA}
              user={location}
              markers={markers}
              onMapClick={(lat, lng) => setLocation(lat, lng, 'Napiling lugar sa mapa')}
              onMarkerClick={pick}
              height="100%"
            />
          </div>
          {!location && <p className="mt-2 text-xs text-brand-text/60 lg:hidden">Tip: i-tap ang mapa para ilagay ang lokasyon mo.</p>}
        </div>

        <div className={`flex min-h-0 flex-col p-4 ${cardClass()}`}>
          {location ? (
            <>
              <div className="flex items-center gap-2">
                <SegmentedControl
                  ariaLabel="Ayusin ayon sa"
                  options={SORTS.map((o) => ({ value: o.key, label: o.label }))}
                  value={sort}
                  onChange={setSort}
                  className="min-w-0 flex-1"
                />
                <Chip active={showFilters || filters.length > 0} onClick={() => setShowFilters((v) => !v)}>
                  <span className="flex items-center gap-1">
                    <SlidersHorizontal size={12} />
                    <span className="sr-only">Filter</span>
                    {filters.length ? filters.length : ''}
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

              <p className="mt-4 mb-2 text-xs font-semibold text-brand-text/55">{ranked.length} pasilidad</p>
              {ranked.length === 0 ? (
                <p className={`p-4 text-sm text-brand-text/75 ${cardClass({ tone: 'cream' })}`}>
                  Walang tugma. Subukang tanggalin ang ilang filter o piliin ang &ldquo;Pinakamalapit&rdquo;.
                </p>
              ) : (
                <ul className="no-scrollbar fade-b max-h-[60dvh] min-h-0 flex-1 space-y-2 overflow-y-auto p-0.5 pb-6 lg:max-h-none">
                  {shown.map((f) => {
                    const active = f.id === facility?.id
                    return (
                      <li key={f.id}>
                        <button
                          type="button"
                          aria-pressed={active}
                          onClick={() => pick(f.id)}
                          className={`w-full p-4 text-left ${cardClass({ tone: 'cream', interactive: true, selected: active })}`}
                        >
                          <div className="flex items-start justify-between gap-3">
                            <p className={`font-bold leading-snug ${active ? 'text-brand-primary' : 'text-brand-text'}`}>{f.name}</p>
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
            <p className="my-auto p-6 text-center text-sm text-brand-text/70">
              Ilagay muna ang lokasyon mo — mag-type sa itaas, pindutin ang GPS, o i-tap ang mapa.
            </p>
          )}

          {/* Desktop Back/Next live at the bottom of the list panel. */}
          <div className="mt-3 hidden items-center justify-between gap-3 border-t border-brand-line pt-3 lg:flex">
            <Button variant="ghost" onClick={back}>
              <ArrowLeft size={16} /> Bumalik
            </Button>
            <Button onClick={next} disabled={!facility}>
              Susunod <ArrowRight size={16} />
            </Button>
          </div>
        </div>
      </div>
    </StepShell>
  )
}

function Tag({ children }: { children: React.ReactNode }) {
  return <span className="rounded-full bg-brand-surface px-2 py-0.5 text-[11px] font-semibold text-brand-primary">{children}</span>
}

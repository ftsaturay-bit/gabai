'use client'

import { Bus, Footprints, Loader2, TrainFront, type LucideIcon } from 'lucide-react'
import { useCallback, useEffect, useState } from 'react'
import { LeafletMap } from '@/components/map/LeafletMap'
import { Button } from '@/components/ui/Button'
import { Card, SectionLabel, cardClass } from '@/components/ui/Card'
import { StepShell } from '@/components/ui/StepShell'
import { useGabAiStore } from '@/lib/store'
import type { CommutePlan } from '@/lib/visit'
import type { StageProps } from '../StageSwitch'

const MODE_ICON: Record<string, LucideIcon> = { Walk: Footprints, MRT: TrainFront, LRT: TrainFront }
const MODE_LABEL: Record<string, string> = { Walk: 'Lakad', Tricycle: 'Tricycle', Jeepney: 'Jeep', Bus: 'Bus', MRT: 'MRT', LRT: 'LRT' }

type CommuteResponse = Omit<CommutePlan, 'geometry'> & { routeGeometry?: { coordinates: [number, number][] } }

/** Fares can have centavos (e.g. 18.25); whole pesos stay without decimals. */
const peso = (n: number) => (Number.isInteger(n) ? String(n) : n.toFixed(2))

export function StepPaano({ visit, go }: StageProps) {
  const updateVisit = useGabAiStore((s) => s.updateVisit)
  const { location, facility, commute } = visit
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(false)

  const load = useCallback(async () => {
    if (!location || !facility) return
    setLoading(true)
    setError(false)
    try {
      const res = await fetch('/api/commute', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          originLat: location.lat,
          originLng: location.lng,
          destinationLat: facility.lat,
          destinationLng: facility.lng,
          facilityName: facility.name,
        }),
      })
      if (!res.ok) throw new Error('commute failed')
      const data = (await res.json()) as CommuteResponse
      updateVisit(visit.id, {
        commute: {
          totalTime: data.totalTime,
          totalFare: data.totalFare,
          legs: data.legs,
          geometry: data.routeGeometry?.coordinates.map(([lng, lat]) => [lat, lng] as [number, number]),
        },
      })
    } catch {
      setError(true)
    } finally {
      setLoading(false)
    }
  }, [location, facility, updateVisit, visit.id])

  useEffect(() => {
    if (!commute && location && facility) void load()
  }, [commute, location, facility, load])

  const back = () => go({ stage: 'paghahanda', step: 'pupunta' })

  if (!location || !facility) {
    return (
      <StepShell title="Paano pumunta" onBack={back}>
        <p className="text-brand-text/75">Pumili muna ng pasilidad sa nakaraang hakbang.</p>
      </StepShell>
    )
  }

  return (
    <StepShell
      title="Paano pumunta"
      subtitle={`Papunta sa ${facility.name}. Pamasahe batay sa LTFRB 2024 fare matrix.`}
      onBack={back}
      onNext={() => go({ stage: 'paghahanda', step: 'dadalhin' })}
    >
      {loading && (
        <p className="flex items-center gap-2 text-sm text-brand-text/70">
          <Loader2 size={16} className="animate-spin" /> Kinukuwenta ang ruta…
        </p>
      )}
      {error && (
        <Card className="flex flex-wrap items-center justify-between gap-3">
          <p className="text-sm">Hindi makuha ang ruta ngayon.</p>
          <Button variant="ghost" onClick={() => void load()}>
            Subukan ulit
          </Button>
        </Card>
      )}
      {commute && (
        <div className="grid grid-cols-[minmax(0,1fr)] gap-5 lg:grid-cols-[360px_minmax(0,1fr)]">
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-3">
              <Card className="p-4">
                <SectionLabel>Tagal</SectionLabel>
                <p className="font-heading text-2xl font-extrabold text-brand-primary">{commute.totalTime}</p>
              </Card>
              <Card className="p-4">
                <SectionLabel>Pamasahe</SectionLabel>
                <p className="font-heading text-2xl font-extrabold text-brand-primary">₱{peso(commute.totalFare)}</p>
              </Card>
            </div>
            <ol className="space-y-2">
              {commute.legs.map((leg, i) => {
                const Icon = MODE_ICON[leg.mode] ?? Bus
                return (
                  <li key={i} className={`flex gap-3 p-4 ${cardClass()}`}>
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-brand-soft text-brand-primary">
                      <Icon size={18} />
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="flex justify-between gap-2 text-sm font-bold">
                        <span>{MODE_LABEL[leg.mode] ?? leg.mode}</span>
                        <span>{leg.fare ? `₱${peso(leg.fare)}` : 'Libre'}</span>
                      </p>
                      <p className="text-sm text-brand-text/75">{leg.instruction}</p>
                    </div>
                  </li>
                )
              })}
            </ol>
          </div>
          <LeafletMap
            center={[facility.lat, facility.lng]}
            user={location}
            markers={[{ id: facility.id, lat: facility.lat, lng: facility.lng, label: facility.name, active: true }]}
            route={commute.geometry}
            height={380}
          />
        </div>
      )}
    </StepShell>
  )
}

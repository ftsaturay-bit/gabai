'use client'

import { Loader2, LocateFixed, MapPin } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { Button } from '@/components/ui/Button'

type Place = { label: string; lat: number; lng: number }

export function LocationBar({
  label,
  onPick,
}: {
  label?: string
  onPick: (place: Place) => void
}) {
  const [query, setQuery] = useState('')
  const [results, setResults] = useState<Place[]>([])
  const [open, setOpen] = useState(false)
  const [message, setMessage] = useState('')
  const [locating, setLocating] = useState(false)
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined)

  useEffect(() => {
    clearTimeout(timer.current)
    const q = query.trim()
    if (q.length < 3) {
      setResults([])
      return
    }
    timer.current = setTimeout(async () => {
      try {
        const res = await fetch(`/api/geocode?q=${encodeURIComponent(q)}`)
        const data = (await res.json()) as { results: Place[]; error?: string }
        setResults(data.results)
        setOpen(true)
        setMessage(data.error ?? (data.results.length ? '' : 'Walang nahanap. Subukan ang ibang salita o i-tap ang mapa.'))
      } catch {
        setMessage('Hindi mahanap ngayon. I-tap na lang ang mapa.')
      }
    }, 400)
    return () => clearTimeout(timer.current)
  }, [query])

  const useGps = () => {
    if (!navigator.geolocation) {
      setMessage('Hindi makuha ang lokasyon. Mag-type o i-tap ang mapa.')
      return
    }
    setLocating(true)
    setMessage('')
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setLocating(false)
        onPick({ label: 'Kasalukuyang lokasyon (GPS)', lat: pos.coords.latitude, lng: pos.coords.longitude })
      },
      () => {
        setLocating(false)
        setMessage('Hindi makuha ang lokasyon. Mag-type o i-tap ang mapa.')
      },
      { enableHighAccuracy: true, timeout: 10000 },
    )
  }

  return (
    <div className="relative">
      <div className="flex flex-col gap-2 sm:flex-row">
        <div className="relative flex-1">
          <MapPin size={18} className="absolute top-1/2 left-4 -translate-y-1/2 text-brand-text/45" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onFocus={() => results.length && setOpen(true)}
            placeholder={label ? 'Palitan ang lokasyon' : 'Saan ka manggagaling? (barangay, kalye, landmark)'}
            aria-label="Hanapin ang lokasyon mo"
            className="min-h-12 w-full rounded-full border border-brand-line bg-white pr-4 pl-11 text-[15px] outline-none placeholder:text-brand-text/45 focus:border-brand-primary"
          />
        </div>
        <Button variant="ghost" onClick={useGps} disabled={locating}>
          {locating ? <Loader2 size={16} className="animate-spin" /> : <LocateFixed size={16} />}
          Gamitin ang GPS
        </Button>
      </div>
      {label && <p className="mt-2 text-xs text-brand-text/60">Napili: {label}</p>}
      {message && <p className="mt-2 text-sm font-semibold text-brand-warning">{message}</p>}
      {open && results.length > 0 && (
        <ul className="absolute z-[600] mt-2 w-full overflow-hidden rounded-2xl border border-brand-line bg-white shadow-lg">
          {results.map((r) => (
            <li key={`${r.lat},${r.lng}`}>
              <button
                type="button"
                className="w-full px-4 py-3 text-left text-sm hover:bg-brand-soft"
                onClick={() => {
                  onPick(r)
                  setOpen(false)
                  setQuery('')
                }}
              >
                {r.label}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}

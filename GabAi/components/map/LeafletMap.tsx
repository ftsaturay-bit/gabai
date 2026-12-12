'use client'

import { useEffect, useRef, useState } from 'react'
import { loadLeaflet, type Leaflet } from './loadLeaflet'

export interface MapMarker {
  id: string
  lat: number
  lng: number
  label: string
  active?: boolean
}

const markerHtml = (active?: boolean) =>
  `<div style="width:${active ? 28 : 20}px;height:${active ? 28 : 20}px;border-radius:50%;background:#510400;border:3px solid #fff;box-shadow:0 2px 6px rgba(0,0,0,.35)"></div>`

export function LeafletMap({
  center,
  zoom = 13,
  user,
  markers = [],
  route,
  onMapClick,
  onMarkerClick,
  height = 360,
}: {
  center: [number, number]
  zoom?: number
  user?: { lat: number; lng: number } | null
  markers?: MapMarker[]
  route?: [number, number][]
  onMapClick?: (lat: number, lng: number) => void
  onMarkerClick?: (id: string) => void
  /** Pixels, or any CSS height such as "100%". */
  height?: number | string
}) {
  const el = useRef<HTMLDivElement>(null)
  const map = useRef<Leaflet>(null)
  const L = useRef<Leaflet>(null)
  const layer = useRef<Leaflet>(null)
  const handlers = useRef({ onMapClick, onMarkerClick })
  const [hint, setHint] = useState<string | null>(null)
  const [failed, setFailed] = useState(false)
  const [ready, setReady] = useState(false)

  handlers.current = { onMapClick, onMarkerClick }

  // Create the map once.
  useEffect(() => {
    let cancelled = false
    let hintTimer: ReturnType<typeof setTimeout>
    loadLeaflet()
      .then((lib) => {
        if (cancelled || !el.current || map.current) return
        L.current = lib
        // On phones one finger scrolls the page; the map pans only after a tap on it. Pinch still zooms.
        const touch = Boolean(lib.Browser.mobile)
        const m = lib.map(el.current, { scrollWheelZoom: false, zoomControl: false, dragging: !touch }).setView(center, zoom)
        const showHint = (text: string) => {
          setHint(text)
          clearTimeout(hintTimer)
          hintTimer = setTimeout(() => setHint(null), 1500)
        }
        if (touch) {
          m.on('click', () => m.dragging.enable())
          el.current.addEventListener(
            'touchmove',
            (e: TouchEvent) => {
              if (e.touches.length === 1 && !m.dragging.enabled()) showHint('I-tap muna ang mapa para galawin ito')
            },
            { passive: true },
          )
        }
        lib.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', { attribution: '© OpenStreetMap' }).addTo(m)
        lib.control.zoom({ position: 'bottomright' }).addTo(m)
        m.on('click', (e: { latlng: { lat: number; lng: number } }) => handlers.current.onMapClick?.(e.latlng.lat, e.latlng.lng))
        el.current.addEventListener(
          'wheel',
          (e: WheelEvent) => {
            if (e.ctrlKey) {
              e.preventDefault()
              if (e.deltaY < 0) m.zoomIn()
              else m.zoomOut()
            } else {
              showHint('Pindutin ang Ctrl para mag-zoom')
            }
          },
          { passive: false },
        )
        layer.current = lib.layerGroup().addTo(m)
        map.current = m
        setReady(true)
      })
      .catch(() => setFailed(true))
    return () => {
      cancelled = true
      clearTimeout(hintTimer)
      map.current?.remove()
      map.current = null
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps -- created once; later props sync below
  }, [])

  // Sync markers, user dot and route.
  useEffect(() => {
    const lib = L.current
    const m = map.current
    if (!ready || !lib || !m) return
    layer.current.clearLayers()
    const points: [number, number][] = []

    for (const mk of markers) {
      const icon = lib.divIcon({ html: markerHtml(mk.active), className: '', iconSize: [28, 28], iconAnchor: [14, 14] })
      lib
        .marker([mk.lat, mk.lng], { icon, zIndexOffset: mk.active ? 1000 : 0 })
        .bindTooltip(mk.label, { direction: 'top', offset: [0, -10] })
        .on('click', () => handlers.current.onMarkerClick?.(mk.id))
        .addTo(layer.current)
      points.push([mk.lat, mk.lng])
    }
    if (user) {
      lib
        .circleMarker([user.lat, user.lng], { radius: 9, color: '#fff', weight: 3, fillColor: '#2563eb', fillOpacity: 1 })
        .bindTooltip('Ikaw', { permanent: true, direction: 'top', offset: [0, -10] })
        .addTo(layer.current)
      points.push([user.lat, user.lng])
    }
    if (route && route.length > 1) {
      const line = lib.polyline(route, { color: '#510400', weight: 5, opacity: 0.85 }).addTo(layer.current)
      m.fitBounds(line.getBounds(), { padding: [32, 32] })
    } else if (points.length > 1) {
      m.fitBounds(lib.latLngBounds(points), { padding: [32, 32], maxZoom: 15 })
    } else if (points.length === 1) {
      m.setView(points[0], 15)
    }
  }, [ready, markers, user, route])

  if (failed) {
    return (
      <div className="flex items-center justify-center rounded-2xl bg-brand-surface p-6 text-sm text-brand-text/70 shadow-card" style={{ height }}>
        Hindi ma-load ang mapa. Puwede ka pa ring pumili sa listahan.
      </div>
    )
  }

  return (
    <div className="relative overflow-hidden rounded-2xl shadow-card" style={{ height }}>
      <div ref={el} className="h-full w-full" />
      {hint && (
        <div className="pointer-events-none absolute inset-0 z-[500] flex items-center justify-center bg-black/35 text-sm font-semibold text-white">
          {hint}
        </div>
      )}
    </div>
  )
}

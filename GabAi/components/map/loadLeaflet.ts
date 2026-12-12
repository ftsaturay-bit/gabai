/* eslint-disable @typescript-eslint/no-explicit-any -- Leaflet is loaded from the CDN without bundled types */
export type Leaflet = any

let pending: Promise<Leaflet> | null = null

/** Loads Leaflet 1.9.4 from unpkg once per page and resolves with the global `L`. */
export function loadLeaflet(): Promise<Leaflet> {
  if (typeof window === 'undefined') return Promise.reject(new Error('Leaflet needs a browser'))
  const w = window as any
  if (w.L) return Promise.resolve(w.L)
  if (pending) return pending

  pending = new Promise((resolve, reject) => {
    if (!document.getElementById('leaflet-css')) {
      const link = document.createElement('link')
      link.id = 'leaflet-css'
      link.rel = 'stylesheet'
      link.href = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.css'
      document.head.appendChild(link)
    }
    const script = document.createElement('script')
    script.src = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.js'
    script.onload = () => resolve(w.L)
    script.onerror = () => {
      pending = null
      reject(new Error('Hindi ma-load ang mapa'))
    }
    document.head.appendChild(script)
  })
  return pending
}

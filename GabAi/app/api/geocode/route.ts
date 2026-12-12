import { NextResponse } from 'next/server'

type NominatimHit = { display_name: string; lat: string; lon: string }

export async function GET(req: Request) {
  const q = new URL(req.url).searchParams.get('q')?.trim() ?? ''
  if (q.length < 3) return NextResponse.json({ results: [] })

  const url = `https://nominatim.openstreetmap.org/search?format=json&countrycodes=ph&limit=5&q=${encodeURIComponent(q)}`
  try {
    const res = await fetch(url, { headers: { 'User-Agent': 'GabAI/1.0 (hackathon demo)' } })
    if (!res.ok) throw new Error(`Nominatim ${res.status}`)
    const hits = (await res.json()) as NominatimHit[]
    return NextResponse.json({
      results: hits.map((h) => ({ label: h.display_name, lat: Number(h.lat), lng: Number(h.lon) })),
    })
  } catch (err) {
    console.warn('[geocode]', err)
    return NextResponse.json({ results: [], error: 'Hindi mahanap ngayon. I-tap na lang ang mapa.' }, { status: 502 })
  }
}

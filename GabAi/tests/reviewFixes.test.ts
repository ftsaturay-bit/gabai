import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { cardClass } from '@/components/ui/Card'

const src = (p: string) => readFileSync(p, 'utf8')

describe('final review fixes', () => {
  it('done checklist cards keep their green tint (no white surface winning on class order)', () => {
    const c = cardClass({ tone: 'success' })
    expect(c).toContain('bg-brand-success/10')
    expect(c).not.toContain('bg-brand-surface')
  })

  it('Pag-uwi and Alaala left columns are not sticky, so long summaries are never clipped', () => {
    expect(src('components/visit/pag-uwi/PagUwi.tsx')).not.toContain('lg:sticky')
    expect(src('components/alaala/AlaalaList.tsx')).not.toContain('lg:sticky')
  })

  it('Saan pupunta list scrolls on phones too, and leaves room for the selected outline', () => {
    const ul = src('components/visit/paghahanda/StepPupunta.tsx').match(/<ul className="([^"]*)"/)![1].split(' ')
    expect(ul).toContain('overflow-y-auto')
    expect(ul.some((c) => /^max-h-\[/.test(c))).toBe(true)
    expect(ul).toContain('lg:max-h-none')
    expect(ul).toContain('p-0.5')
  })

  it('SegmentedControl measures the active option against the track, not the page', () => {
    const s = src('components/ui/SegmentedControl.tsx')
    expect(s).not.toContain('offsetLeft')
    expect(s).toContain('getBoundingClientRect')
  })
})

describe('Alaala visit list', () => {
  it('constrains its single phone column so long visit names truncate instead of widening the page', () => {
    const ul = src('components/alaala/AlaalaList.tsx').match(/<ul className="([^"]*)"/)![1].split(' ')
    expect(ul).toContain('grid-cols-1')
  })
})

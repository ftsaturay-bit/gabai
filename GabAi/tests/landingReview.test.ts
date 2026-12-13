import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { FIGURES } from '@/lib/landing'

const src = (p: string) => readFileSync(p, 'utf8')
const css = src('app/globals.css')

function token(name: string): string {
  const m = css.match(new RegExp(`--color-${name}:\\s*(#[0-9a-fA-F]{6})`))
  if (!m) throw new Error(`token ${name} missing`)
  return m[1]
}
function luminance(hex: string): number {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4))
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}
function contrast(a: string, b: string): number {
  const [x, y] = [luminance(a), luminance(b)].sort((p, q) => q - p)
  return (x + 0.05) / (y + 0.05)
}

describe('landing: reduced motion', () => {
  it('Reveal never picks a branch from useReducedMotion (server and client would disagree)', () => {
    expect(src('components/landing/Reveal.tsx')).not.toContain('useReducedMotion')
  })
  it('reduced motion forces revealed blocks visible and the phone straight, in CSS', () => {
    const reduce = css.slice(css.indexOf('@media (prefers-reduced-motion: reduce)'))
    expect(reduce).toMatch(/\[data-reveal\][^}]*opacity:\s*1\s*!important/)
    expect(reduce).toMatch(/\[data-tilt\][^}]*transform:\s*none\s*!important/)
  })
  it('the hero headline is visible without JavaScript and does not animate under reduced motion', () => {
    expect(src('components/landing/Hero.tsx')).not.toContain('BlurText')
    expect(css).toMatch(/@keyframes heroWord/)
    const reduce = css.slice(css.indexOf('@media (prefers-reduced-motion: reduce)'))
    expect(reduce).toMatch(/\.hero-word[^}]*animation:\s*none\s*!important/)
  })
  it('only the hero phone subscribes to scroll', () => {
    const s = src('components/landing/PhoneFrame.tsx')
    const body = s.slice(s.indexOf('export function PhoneFrame'))
    const end = body.indexOf('\n}\n')
    expect(body.slice(0, end)).not.toContain('useScroll(')
    expect(s).toMatch(/function TiltFrame[\s\S]*useScroll\(/)
  })
})

describe('landing: small gold text contrast', () => {
  it('gold ink on cream and light gold on maroon both reach 4.5:1', () => {
    expect(contrast(token('brand-gold-ink'), token('brand-bg'))).toBeGreaterThanOrEqual(4.5)
    expect(contrast(token('brand-gold-light'), token('brand-primary'))).toBeGreaterThanOrEqual(4.5)
  })
  it('small eyebrow/label text no longer uses the low-contrast gold', () => {
    for (const f of ['Steps', 'Features', 'Figures']) {
      const s = src(`components/landing/${f}.tsx`)
      expect(s, f).not.toMatch(/text-(xs|sm)[^"]*text-brand-warning|text-brand-warning[^"]*text-(xs|sm)/)
    }
    expect(src('components/landing/Hero.tsx')).toMatch(/rounded-full bg-brand-warning\/15[^"]*text-brand-gold-ink/)
  })
})

describe('landing: emergency and sources', () => {
  it('hotline pills are at least 44px tall', () => {
    expect(src('components/landing/Hero.tsx')).toMatch(/href=\{`tel:[\s\S]*?min-h-11/)
  })
  it('the literacy figure names the journal the spec cites', () => {
    expect(FIGURES[1].source).toContain('Health Literacy Research and Practice')
  })
})

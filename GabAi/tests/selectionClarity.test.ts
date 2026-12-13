import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { cardClass } from '@/components/ui/Card'

describe('selection and separation clarity', () => {
  it('a selected card has a tinted fill and a 2px outline, not just a hairline', () => {
    const c = cardClass({ selected: true, interactive: true }).split(' ')
    expect(c).toContain('bg-brand-selected')
    expect(c).toContain('outline-2')
    expect(c).not.toContain('bg-brand-surface')
  })

  it('cream cards carry a border so stacked items read as separate', () => {
    expect(cardClass({ tone: 'cream' }).split(' ')).toContain('border')
  })

  it('the selected tint token exists', () => {
    expect(readFileSync('app/globals.css', 'utf8')).toMatch(/--color-brand-selected:/)
  })

  it('need choices show a radio indicator', () => {
    expect(readFileSync('components/visit/paghahanda/StepKailangan.tsx', 'utf8')).toContain('data-radio')
  })

  it('the footer sits at the bottom of short pages', () => {
    const l = readFileSync('app/layout.tsx', 'utf8')
    expect(l).toMatch(/<body className="[^"]*flex[^"]*flex-col/)
    expect(l).toMatch(/<div className="[^"]*flex-1[^"]*">\{children\}<\/div>/)
  })
})

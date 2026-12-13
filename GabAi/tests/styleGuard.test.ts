import fs from 'node:fs'
import path from 'node:path'
import { describe, expect, it } from 'vitest'

/** Folders/files whose styling must follow the Warm & airy rules. Each polish task adds its screens. */
const GUARDED = ['components/ui', 'components/visit/StageProgress.tsx', 'components/nav', 'components/visit/VisitFlow.tsx', 'components/visit/NewVisitButton.tsx', 'components/visit/paghahanda', 'components/map', 'components/visit/konsulta', 'components/visit/pag-uwi', 'components/visit/InstructionList.tsx', 'components/alaala', 'app/alaala', 'app/onboarding', 'app/emergency', 'app/about', 'components/landing']

function tsxFiles(entry: string): string[] {
  const full = path.resolve(entry)
  if (!fs.existsSync(full)) return []
  if (fs.statSync(full).isFile()) return entry.endsWith('.tsx') ? [entry] : []
  return fs.readdirSync(full).flatMap((name) => tsxFiles(path.join(entry, name)))
}

/** Every quoted or template string in the file (class names live in these). */
function strings(src: string): string[] {
  return src.match(/(["'`])(?:\\.|(?!\1)[^\\])*\1/g) ?? []
}

const files = [...new Set(GUARDED.flatMap(tsxFiles))]

describe('Warm & airy style guard', () => {
  it('guards at least one file', () => {
    expect(files.length).toBeGreaterThan(0)
  })

  for (const file of files) {
    const src = fs.readFileSync(file, 'utf8')
    const norm = file.replace(/\\/g, '/')

    it(`${norm}: R1 bg-brand-card only inside components/ui`, () => {
      if (norm.startsWith('components/ui/')) return
      expect(src.includes('bg-brand-card'), `${norm} uses bg-brand-card; use Card/cardClass`).toBe(false)
    })

    it(`${norm}: R2 scrolling areas hide their scrollbar`, () => {
      const bad = strings(src).filter((s) => /overflow-[xy]-auto/.test(s) && !s.includes('no-scrollbar'))
      expect(bad, `${norm}: add no-scrollbar to ${bad.join(' | ')}`).toEqual([])
    })

    it(`${norm}: R3 no max-w-5xl`, () => {
      expect(src.includes('max-w-5xl'), `${norm} still uses max-w-5xl`).toBe(false)
    })

    it(`${norm}: R4 movement only with motion-safe`, () => {
      const bad = strings(src)
        .flatMap((s) => s.split(/\s+/))
        .filter((c) => /(^|:)transition-transform$|hover:-?translate-[xy]/.test(c) && !c.includes('motion-safe:'))
      expect(bad, `${norm}: prefix with motion-safe: ${bad.join(' ')}`).toEqual([])
    })
  }

  it('SegmentedControl keeps aria-pressed and aria-selected', () => {
    const src = fs.readFileSync('components/ui/SegmentedControl.tsx', 'utf8')
    expect(src).toContain('aria-pressed')
    expect(src).toContain('aria-selected')
  })
})

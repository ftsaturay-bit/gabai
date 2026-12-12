import { describe, expect, it } from 'vitest'
import { parseVisitLocation, visitHref } from '@/lib/visitNav'

const p = (s: string) => new URLSearchParams(s)

describe('parseVisitLocation', () => {
  it('reads a valid paghahanda step', () => {
    expect(parseVisitLocation(p('stage=paghahanda&step=paano'), 'paghahanda')).toEqual({ stage: 'paghahanda', step: 'paano' })
  })

  it('reads a valid konsulta tab', () => {
    expect(parseVisitLocation(p('stage=konsulta&tab=resulta'), 'paghahanda')).toEqual({ stage: 'konsulta', tab: 'resulta' })
  })

  it('falls back to the visit status for an unknown stage', () => {
    expect(parseVisitLocation(p('stage=xyz'), 'konsulta')).toEqual({ stage: 'konsulta', tab: 'karapatan' })
  })

  it('falls back to the first step for an unknown step', () => {
    expect(parseVisitLocation(p('stage=paghahanda&step=nope'), 'paghahanda')).toEqual({ stage: 'paghahanda', step: 'kailangan' })
  })

  it('starts at kailangan with no params', () => {
    expect(parseVisitLocation(p(''), 'paghahanda')).toEqual({ stage: 'paghahanda', step: 'kailangan' })
  })

  it('sends a finished visit to pag-uwi', () => {
    expect(parseVisitLocation(p(''), 'tapos')).toEqual({ stage: 'pag-uwi' })
  })
})

describe('visitHref', () => {
  it('builds konsulta links', () => {
    expect(visitHref({ stage: 'konsulta', tab: 'resulta' })).toBe('/visit?stage=konsulta&tab=resulta')
  })

  it('builds paghahanda links', () => {
    expect(visitHref({ stage: 'paghahanda', step: 'pupunta' })).toBe('/visit?stage=paghahanda&step=pupunta')
  })

  it('builds pag-uwi links', () => {
    expect(visitHref({ stage: 'pag-uwi' })).toBe('/visit?stage=pag-uwi')
  })
})

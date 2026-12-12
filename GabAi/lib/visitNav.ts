import type { VisitStatus } from '@/lib/visit'

export const STAGES = ['paghahanda', 'konsulta', 'pag-uwi'] as const
export const PAGHAHANDA_STEPS = ['kailangan', 'pupunta', 'paano', 'dadalhin', 'katagal'] as const
export const KONSULTA_TABS = ['karapatan', 'sinabi', 'resulta'] as const

export type Stage = (typeof STAGES)[number]
export type PaghahandaStep = (typeof PAGHAHANDA_STEPS)[number]
export type KonsultaTab = (typeof KONSULTA_TABS)[number]

export type VisitLocation =
  | { stage: 'paghahanda'; step: PaghahandaStep }
  | { stage: 'konsulta'; tab: KonsultaTab }
  | { stage: 'pag-uwi' }

export const STAGE_LABELS: Record<Stage, string> = {
  paghahanda: 'Paghahanda',
  konsulta: 'Sa Konsulta',
  'pag-uwi': 'Pag-uwi',
}

const includes = <T extends string>(list: readonly T[], v: string | null): v is T => v !== null && list.includes(v as T)

function stageFromStatus(status: VisitStatus): Stage {
  return status === 'tapos' ? 'pag-uwi' : status
}

export function parseVisitLocation(params: URLSearchParams, fallbackStatus: VisitStatus): VisitLocation {
  const raw = params.get('stage')
  const stage: Stage = includes(STAGES, raw) ? raw : stageFromStatus(fallbackStatus)
  if (stage === 'paghahanda') {
    const step = params.get('step')
    return { stage, step: includes(PAGHAHANDA_STEPS, step) ? step : 'kailangan' }
  }
  if (stage === 'konsulta') {
    const tab = params.get('tab')
    return { stage, tab: includes(KONSULTA_TABS, tab) ? tab : 'karapatan' }
  }
  return { stage: 'pag-uwi' }
}

export function visitHref(loc: VisitLocation): string {
  if (loc.stage === 'paghahanda') return `/visit?stage=paghahanda&step=${loc.step}`
  if (loc.stage === 'konsulta') return `/visit?stage=konsulta&tab=${loc.tab}`
  return '/visit?stage=pag-uwi'
}

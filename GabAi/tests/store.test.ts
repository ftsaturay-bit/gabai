import { beforeEach, describe, expect, it } from 'vitest'
import { migrateStore, useGabAiStore } from '@/lib/store'

describe('store', () => {
  beforeEach(() => useGabAiStore.setState({ user: null, visits: [], activeVisitId: null }))

  it('startVisit creates a visit and makes it active', () => {
    const id = useGabAiStore.getState().startVisit()
    const s = useGabAiStore.getState()
    expect(s.activeVisitId).toBe(id)
    expect(s.getActiveVisit()?.status).toBe('paghahanda')
  })

  it('finishVisit marks it tapos and clears the active id', () => {
    const id = useGabAiStore.getState().startVisit()
    useGabAiStore.getState().finishVisit(id)
    const s = useGabAiStore.getState()
    expect(s.visits[0].status).toBe('tapos')
    expect(s.activeVisitId).toBeNull()
  })

  it('updateVisit merges a patch and bumps updatedAt', () => {
    const id = useGabAiStore.getState().startVisit()
    const before = useGabAiStore.getState().visits[0].updatedAt
    useGabAiStore.getState().updateVisit(id, { checklist: { id: true } })
    const v = useGabAiStore.getState().visits[0]
    expect(v.checklist).toEqual({ id: true })
    expect(v.updatedAt >= before).toBe(true)
  })

  it('discardVisit removes it', () => {
    const id = useGabAiStore.getState().startVisit()
    useGabAiStore.getState().discardVisit(id)
    expect(useGabAiStore.getState().visits).toEqual([])
    expect(useGabAiStore.getState().activeVisitId).toBeNull()
  })
})

describe('migrateStore', () => {
  it('converts v1 encounters into visits', () => {
    const out = migrateStore(
      { user: null, encounters: [{ id: 'a', symptoms: 'ubo', phase: 'during' }], currentEncounterId: 'a' },
      1,
    )
    expect(out.visits[0].need.text).toBe('ubo')
    expect(out.activeVisitId).toBe('a')
  })
})

describe('migrateStore with damaged v1 data', () => {
  it('drops or repairs bad encounters instead of throwing', () => {
    const out = migrateStore(
      { encounters: [{ id: 'bad', createdAt: 'garbage', toRemember: 'x', documentScans: 5 }, null, { id: 'ok', symptoms: 'ubo' }] },
      1,
    )
    expect(out.visits.map((v) => v.id)).toEqual(['bad', 'ok'])
    expect(out.visits[0].instructions).toEqual([])
    expect(out.visits[0].scans).toEqual([])
    expect(Number.isNaN(Date.parse(out.visits[0].createdAt))).toBe(false)
  })

  it('survives encounters that is not an array', () => {
    expect(migrateStore({ encounters: 'nope' }, 1).visits).toEqual([])
    expect(migrateStore(null, 1).visits).toEqual([])
  })
})

describe('hydration flag', () => {
  it('reports finished after the persisted store loads, even without localStorage', async () => {
    const { isHydrated } = await import('@/lib/store')
    expect(isHydrated()).toBe(true)
  })
})

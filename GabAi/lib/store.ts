import { create } from 'zustand'
import { createJSONStorage, persist } from 'zustand/middleware'
import { migrateEncounterV1, newVisit, type Visit } from '@/lib/visit'

export interface UserProfile {
  id: string
  city: string
  philHealth: 'yes' | 'no' | 'not-sure'
  language: 'filipino' | 'taglish' | 'english'
  onboardingComplete: boolean
}

interface PersistedState {
  user: UserProfile | null
  visits: Visit[]
  activeVisitId: string | null
}

interface GabAiStore extends PersistedState {
  setUser: (user: UserProfile) => void
  startVisit: () => string
  updateVisit: (id: string, patch: Partial<Visit>) => void
  discardVisit: (id: string) => void
  finishVisit: (id: string) => void
  getActiveVisit: () => Visit | null
}

/* eslint-disable-next-line @typescript-eslint/no-explicit-any -- persisted v1 state is untyped */
export function migrateStore(persisted: any, version: number): PersistedState {
  if (version < 2) {
    return {
      user: persisted?.user ?? null,
      visits: (persisted?.encounters ?? []).map(migrateEncounterV1),
      activeVisitId: persisted?.currentEncounterId ?? null,
    }
  }
  return persisted as PersistedState
}

const noopStorage = { getItem: () => null, setItem: () => {}, removeItem: () => {} }

export const useGabAiStore = create<GabAiStore>()(
  persist(
    (set, get) => ({
      user: null,
      visits: [],
      activeVisitId: null,

      setUser: (user) => set({ user }),

      startVisit: () => {
        const visit = newVisit()
        set((s) => ({ visits: [...s.visits, visit], activeVisitId: visit.id }))
        return visit.id
      },

      updateVisit: (id, patch) =>
        set((s) => ({
          visits: s.visits.map((v) => (v.id === id ? { ...v, ...patch, updatedAt: new Date().toISOString() } : v)),
        })),

      discardVisit: (id) =>
        set((s) => ({
          visits: s.visits.filter((v) => v.id !== id),
          activeVisitId: s.activeVisitId === id ? null : s.activeVisitId,
        })),

      finishVisit: (id) =>
        set((s) => ({
          visits: s.visits.map((v) =>
            v.id === id ? { ...v, status: 'tapos', updatedAt: new Date().toISOString() } : v,
          ),
          activeVisitId: s.activeVisitId === id ? null : s.activeVisitId,
        })),

      getActiveVisit: () => {
        const { visits, activeVisitId } = get()
        return visits.find((v) => v.id === activeVisitId) ?? null
      },
    }),
    {
      name: 'gabai-storage',
      version: 2,
      storage: createJSONStorage(() => (typeof window === 'undefined' ? noopStorage : localStorage)),
      partialize: (s): PersistedState => ({ user: s.user, visits: s.visits, activeVisitId: s.activeVisitId }),
      migrate: migrateStore,
    },
  ),
)

/** Stable anonymous user ID kept in localStorage. */
export function getOrCreateUserId(): string {
  if (typeof window === 'undefined') return 'ssr-placeholder'
  const existing = localStorage.getItem('gabai-user-id')
  if (existing) return existing
  const id = crypto.randomUUID()
  localStorage.setItem('gabai-user-id', id)
  return id
}

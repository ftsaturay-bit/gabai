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
      visits: (Array.isArray(persisted?.encounters) ? persisted.encounters : []).flatMap((e: unknown) => {
        if (!e || typeof e !== 'object') return []
        try {
          return [migrateEncounterV1(e)]
        } catch {
          return []
        }
      }),
      activeVisitId: persisted?.currentEncounterId ?? null,
    }
  }
  return {
    user: persisted?.user ?? null,
    visits: Array.isArray(persisted?.visits) ? persisted.visits : [],
    activeVisitId: persisted?.activeVisitId ?? null,
  }
}

const noopStorage = { getItem: () => null, setItem: () => {}, removeItem: () => {} }

/** localStorage when it works; a no-op store on the server or when site data is blocked. */
function safeStorage() {
  if (typeof window === 'undefined') return noopStorage
  try {
    window.localStorage.getItem('gabai-storage')
    return window.localStorage
  } catch {
    return noopStorage
  }
}

// Set once loading finishes, whether it worked or failed, so screens never wait forever.
let hydrationDone = false
const hydrationListeners = new Set<() => void>()
export const isHydrated = () => hydrationDone
export function onHydrated(cb: () => void): () => void {
  hydrationListeners.add(cb)
  return () => hydrationListeners.delete(cb)
}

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
      storage: createJSONStorage(safeStorage),
      onRehydrateStorage: () => (_state, error) => {
        if (error) {
          console.warn('[store] Could not load saved data, starting fresh:', error)
          // Deferred: with sync storage this runs before useGabAiStore is assigned.
          queueMicrotask(() => useGabAiStore.setState({ user: null, visits: [], activeVisitId: null }))
        }
        hydrationDone = true
        hydrationListeners.forEach((l) => l())
      },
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

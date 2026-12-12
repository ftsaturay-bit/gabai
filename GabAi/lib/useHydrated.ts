'use client'

import { useSyncExternalStore } from 'react'
import { useGabAiStore } from '@/lib/store'

/** True once the persisted store has loaded from localStorage (always false on the server). */
export function useHydrated(): boolean {
  return useSyncExternalStore(
    (cb) => useGabAiStore.persist.onFinishHydration(cb),
    () => useGabAiStore.persist.hasHydrated(),
    () => false,
  )
}

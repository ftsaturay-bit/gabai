'use client'

import { useSyncExternalStore } from 'react'
import { isHydrated, onHydrated } from '@/lib/store'

/** True once the persisted store has finished loading, even if loading failed (always false on the server). */
export function useHydrated(): boolean {
  return useSyncExternalStore(onHydrated, isHydrated, () => false)
}

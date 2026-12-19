import { useSyncExternalStore } from 'react'
import {
  checkConnection,
  getServerSnapshot,
  getSnapshot,
  subscribe,
} from './networkStatus'

export function useNetworkStatus() {
  const isOnline = useSyncExternalStore(
    subscribe,
    getSnapshot,
    getServerSnapshot,
  )

  return { isOnline, checkConnection }
}

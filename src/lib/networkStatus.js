const canUseDOM =
  typeof window !== 'undefined' && typeof navigator !== 'undefined'

const listeners = new Set()
let listening = false

let isOnline =
  canUseDOM && typeof navigator.onLine === 'boolean' ? navigator.onLine : true

function notify() {
  for (const listener of listeners) {
    listener()
  }
}

function setOnline(next) {
  if (typeof next !== 'boolean' || next === isOnline) {
    return
  }

  isOnline = next
  notify()
}

function handleOnline() {
  setOnline(true)
}

function handleOffline() {
  setOnline(false)
}

function syncFromNavigator() {
  if (!canUseDOM || typeof navigator.onLine !== 'boolean') {
    return
  }

  setOnline(navigator.onLine)
}

export function subscribe(listener) {
  listeners.add(listener)

  if (!listening && canUseDOM) {
    window.addEventListener('online', handleOnline)
    window.addEventListener('offline', handleOffline)
    listening = true
  }

  syncFromNavigator()

  return () => {
    listeners.delete(listener)

    if (listeners.size === 0 && listening && canUseDOM) {
      window.removeEventListener('online', handleOnline)
      window.removeEventListener('offline', handleOffline)
      listening = false
    }
  }
}

export function getSnapshot() {
  return isOnline
}

export function getServerSnapshot() {
  return true
}

export function checkConnection() {
  syncFromNavigator()
  return isOnline
}

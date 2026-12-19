import { useEffect, useRef, useState } from 'react'
import { CircleCheck, WifiOff } from 'lucide-react'
import { useNetworkStatus } from '../../lib/useNetworkStatus'

const RESTORED_MESSAGE_MS = 4000

export function NetworkStatusBanner({ className = '' }) {
  const { isOnline } = useNetworkStatus()
  const [showRestored, setShowRestored] = useState(false)
  const previousOnline = useRef(isOnline)
  const timerRef = useRef(0)

  useEffect(() => {
    const wasOnline = previousOnline.current
    previousOnline.current = isOnline

    if (wasOnline === isOnline) {
      return undefined
    }

    if (!isOnline) {
      if (timerRef.current) {
        window.clearTimeout(timerRef.current)
        timerRef.current = 0
      }
      setShowRestored(false)
      return undefined
    }

    setShowRestored(true)

    if (timerRef.current) {
      window.clearTimeout(timerRef.current)
    }

    timerRef.current = window.setTimeout(() => {
      timerRef.current = 0
      setShowRestored(false)
    }, RESTORED_MESSAGE_MS)

    return () => {
      if (timerRef.current) {
        window.clearTimeout(timerRef.current)
        timerRef.current = 0
      }
    }
  }, [isOnline])

  if (!isOnline) {
    return (
      <div
        className={[
          'network-status',
          'network-status--offline',
          className,
        ]
          .filter(Boolean)
          .join(' ')}
        role="status"
        aria-live="polite"
        aria-atomic="true"
      >
        <WifiOff
          className="network-status__icon"
          size={18}
          aria-hidden="true"
          focusable="false"
        />
        <div className="network-status__copy">
          <p className="network-status__title">You&apos;re offline</p>
          <p className="network-status__description">
            Check your internet connection. Some features may be unavailable.
          </p>
        </div>
      </div>
    )
  }

  if (!showRestored) {
    return null
  }

  return (
    <div
      className={[
        'network-status',
        'network-status--restored',
        className,
      ]
        .filter(Boolean)
        .join(' ')}
      role="status"
      aria-live="polite"
      aria-atomic="true"
    >
      <CircleCheck
        className="network-status__icon"
        size={18}
        aria-hidden="true"
        focusable="false"
      />
      <div className="network-status__copy">
        <p className="network-status__title">Connection restored</p>
        <p className="network-status__description">
          Your browser is back online. Some features may still be unavailable.
        </p>
      </div>
    </div>
  )
}

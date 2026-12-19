import { useEffect, useId, useRef, useState } from 'react'
import './RobotAssistant.css'

/**
 * The exact i2v robot artwork used by the public assistant. Exported so the
 * HRMS top bar can reuse the same asset without duplicating or replacing it.
 */
export function RobotAssistantArt({ className = 'robot-assistant__art' }) {
  const uid = useId().replace(/:/g, '')
  const shellId = `robot-shell-${uid}`
  const metalId = `robot-metal-${uid}`
  const charcoalId = `robot-charcoal-${uid}`
  const visorId = `robot-visor-${uid}`
  const eyeId = `robot-eye-${uid}`
  const redId = `robot-red-${uid}`
  const glowId = `robot-eye-glow-${uid}`

  return (
    <svg
      className={className}
      viewBox="0 0 128 128"
      aria-hidden="true"
      focusable="false"
    >
      <defs>
        <linearGradient id={shellId} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#ffffff" />
          <stop offset="0.42" stopColor="#f2f4f6" />
          <stop offset="0.72" stopColor="#cfd4d9" />
          <stop offset="1" stopColor="#90969d" />
        </linearGradient>

        <linearGradient id={metalId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#7e858c" />
          <stop offset="0.5" stopColor="#444a50" />
          <stop offset="1" stopColor="#1d2125" />
        </linearGradient>

        <linearGradient id={charcoalId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#343a40" />
          <stop offset="1" stopColor="#101215" />
        </linearGradient>

        <radialGradient id={visorId} cx="0.36" cy="0.18" r="0.95">
          <stop offset="0" stopColor="#272c31" />
          <stop offset="0.55" stopColor="#101316" />
          <stop offset="1" stopColor="#060708" />
        </radialGradient>

        <radialGradient id={eyeId} cx="0.5" cy="0.44" r="0.62">
          <stop offset="0" stopColor="#fff3f4" />
          <stop offset="0.28" stopColor="#ff717a" />
          <stop offset="0.62" stopColor="#e21925" />
          <stop offset="1" stopColor="#8a0d17" />
        </radialGradient>

        <radialGradient id={redId} cx="0.5" cy="0.4" r="0.65">
          <stop offset="0" stopColor="#ff8d94" />
          <stop offset="0.45" stopColor="#e21b27" />
          <stop offset="1" stopColor="#8c0e17" />
        </radialGradient>

        <filter id={glowId} x="-120%" y="-120%" width="340%" height="340%">
          <feGaussianBlur stdDeviation="2.4" result="blur" />
          <feMerge>
            <feMergeNode in="blur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>

      <g className="robot-assistant__antenna">
        <circle cx="64" cy="13.5" r="8" fill="#d71920" opacity="0.22" />
        <line
          x1="64"
          y1="18"
          x2="64"
          y2="30"
          stroke="#8e959c"
          strokeWidth="3"
          strokeLinecap="round"
        />
        <circle cx="64" cy="13.2" r="4.2" fill="#ff3f4a" />
        <circle cx="62.8" cy="11.8" r="1.3" fill="#ffffff" opacity="0.85" />
      </g>

      <g className="robot-assistant__head">
        <rect x="14" y="50" width="15" height="28" rx="7.5" fill={`url(#${metalId})`} />
        <rect x="99" y="50" width="15" height="28" rx="7.5" fill={`url(#${metalId})`} />
        <rect x="18" y="56" width="4" height="16" rx="2" fill="#d71920" opacity="0.9" />
        <rect x="106" y="56" width="4" height="16" rx="2" fill="#d71920" opacity="0.9" />

        <rect
          x="24"
          y="26"
          width="80"
          height="68"
          rx="27"
          fill={`url(#${shellId})`}
          stroke="rgba(255, 255, 255, 0.7)"
          strokeWidth="1"
        />
        <path
          d="M36 46c4-12 14-17 28-17s24 5 28 17"
          fill="none"
          stroke="#ffffff"
          strokeWidth="2.4"
          strokeLinecap="round"
          opacity="0.52"
        />
        <path
          d="M30 84c5 7 15 10 34 10s29-3 34-10"
          fill="none"
          stroke="rgba(9, 11, 13, 0.12)"
          strokeWidth="2"
          strokeLinecap="round"
        />

        <rect
          x="36"
          y="40"
          width="56"
          height="38"
          rx="17"
          fill={`url(#${visorId})`}
          stroke="#0a0c0e"
          strokeWidth="1.4"
        />
        <rect x="39" y="43" width="50" height="7" rx="3.5" fill="#ffffff" opacity="0.06" />

        <g className="robot-assistant__eyes">
          <ellipse cx="54" cy="58" rx="5.8" ry="6.6" fill={`url(#${eyeId})`} filter={`url(#${glowId})`} />
          <ellipse cx="74" cy="58" rx="5.8" ry="6.6" fill={`url(#${eyeId})`} filter={`url(#${glowId})`} />
          <circle cx="52.2" cy="55.4" r="1.5" fill="#ffffff" opacity="0.92" />
          <circle cx="72.2" cy="55.4" r="1.5" fill="#ffffff" opacity="0.92" />
        </g>

        <rect x="59" y="69.5" width="10" height="2.6" rx="1.3" fill="#ff525c" opacity="0.8" />

        <rect x="57" y="91" width="14" height="8" rx="4" fill="#5f666e" />
      </g>

      <g className="robot-assistant__body">
        <rect
          x="35"
          y="97"
          width="58"
          height="27"
          rx="13.5"
          fill={`url(#${shellId})`}
          stroke="rgba(9, 11, 13, 0.16)"
          strokeWidth="1"
        />
        <path
          d="M47 100.5h34"
          stroke="#ffffff"
          strokeWidth="2"
          strokeLinecap="round"
          opacity="0.72"
        />
        <rect x="49" y="103" width="30" height="15" rx="7.5" fill={`url(#${charcoalId})`} />
        <circle cx="64" cy="110.5" r="4.6" fill={`url(#${redId})`} />
        <circle cx="64" cy="110.5" r="2" fill="#ffffff" opacity="0.88" />
        <circle cx="43" cy="108" r="2.1" fill="#d71920" opacity="0.9" />
        <circle cx="85" cy="108" r="2.1" fill="#d71920" opacity="0.9" />
      </g>
    </svg>
  )
}

/**
 * Floating robot chat assistant.
 *
 * `onOpen` is the integration point for the chatbox. When it returns `false`,
 * the built-in "coming soon" acknowledgement is skipped.
 *
 * Optional `isOpen`, `controlsId`, and `buttonRef` props let a parent disclose
 * the chat panel accessibly without changing the launcher's default behavior.
 */
export function RobotAssistant({ onOpen, isOpen, controlsId, buttonRef }) {
  const [notifying, setNotifying] = useState(false)
  const timerRef = useRef(0)
  const uid = useId().replace(/:/g, '')
  const bubbleId = `robot-bubble-${uid}`
  const hasDisclosure = typeof isOpen === 'boolean' && Boolean(controlsId)

  useEffect(() => () => window.clearTimeout(timerRef.current), [])

  const handleClick = (event) => {
    const handled = typeof onOpen === 'function' ? onOpen(event) : undefined

    if (handled === false) {
      return
    }

    setNotifying(true)
    window.clearTimeout(timerRef.current)
    timerRef.current = window.setTimeout(() => setNotifying(false), 3200)

    if (event.detail > 0) {
      event.currentTarget.blur()
    }
  }

  return (
    <div className={`robot-assistant${notifying ? ' is-notifying' : ''}`}>
      <span className="robot-assistant__bubble" id={bubbleId} role="status" aria-live="polite" aria-atomic="true">
        {notifying ? "I'm available! Live chat is coming soon." : 'Hi! How can I help you?'}
      </span>

      <button
        ref={buttonRef}
        type="button"
        className="robot-assistant__button"
        onClick={handleClick}
        aria-label={isOpen ? 'Close the i2v AI assistant' : 'Open the i2v AI assistant'}
        aria-expanded={hasDisclosure ? isOpen : undefined}
        aria-controls={hasDisclosure ? controlsId : undefined}
        aria-describedby={isOpen ? undefined : bubbleId}
        title={isOpen ? 'Close i2v AI assistant' : 'i2v AI assistant'}
      >
        <span className="robot-assistant__float">
          <span className="robot-assistant__glow" aria-hidden="true" />
          <RobotAssistantArt />
        </span>
      </button>
    </div>
  )
}

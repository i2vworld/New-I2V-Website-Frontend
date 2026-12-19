import { useEffect, useId, useRef } from 'react'
import markLogo from '../../assets/brand/i2v-logo.png'
import robotBody from '../../assets/brand/login-robot.png'
import robotHand from '../../assets/brand/login-robot-hand.png'
import '../../styles/loginMascot.css'

const clamp = (value, min, max) => Math.min(max, Math.max(min, value))

const FLAME_SPARKS = [
  { cx: -16, cy: 34, dx: '-10px', dy: '74px', r: 3.2, dur: '2.1s', delay: 0, fill: '#e9fdff' },
  { cx: 16, cy: 46, dx: '10px', dy: '80px', r: 2.7, dur: '2.5s', delay: -0.7, fill: '#9df0ff' },
  { cx: -8, cy: 70, dx: '-4px', dy: '72px', r: 3.4, dur: '2.8s', delay: -1.3, fill: '#ffffff' },
  { cx: 10, cy: 96, dx: '5px', dy: '76px', r: 2.5, dur: '2.3s', delay: -0.4, fill: '#7ce6ff' },
  { cx: -24, cy: 116, dx: '-12px', dy: '64px', r: 2.8, dur: '2.6s', delay: -1.8, fill: '#d7fbff' },
  { cx: 22, cy: 134, dx: '11px', dy: '62px', r: 2.3, dur: '2.1s', delay: -1.1, fill: '#9bedff' },
  { cx: -4, cy: 152, dx: '-3px', dy: '58px', r: 2.6, dur: '2.9s', delay: -2.2, fill: '#6fe1ff' },
  { cx: 4, cy: 176, dx: '4px', dy: '50px', r: 2.2, dur: '2.4s', delay: -0.2, fill: '#e9fdff' },
]

/**
 * Left-panel login mascot. Purely decorative: pointer motion and blinking are
 * driven through CSS variables and class toggles on the root node so the
 * animation loop never triggers React re-renders.
 */
export function LoginMascot() {
  const rootRef = useRef(null)
  const uid = useId().replace(/:/g, '')

  const flameAura = `login-flame-aura-${uid}`
  const flameOuter = `login-flame-outer-${uid}`
  const flameMid = `login-flame-mid-${uid}`
  const flameCore = `login-flame-core-${uid}`

  useEffect(() => {
    const root = rootRef.current
    if (!root) return undefined

    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)')
    const state = {
      x: 0,
      y: 0,
      targetX: 0,
      targetY: 0,
      frame: 0,
      waveTimer: 0,
      blinkTimer: 0,
      blinkCloseTimer: 0,
      blinkDoubleTimer: 0,
    }

    const writeLook = () => {
      root.style.setProperty('--look-x', state.x.toFixed(4))
      root.style.setProperty('--look-y', state.y.toFixed(4))
    }

    const tick = () => {
      state.frame = 0
      state.x += (state.targetX - state.x) * 0.15
      state.y += (state.targetY - state.y) * 0.15

      const settled =
        Math.abs(state.targetX - state.x) < 0.002 &&
        Math.abs(state.targetY - state.y) < 0.002

      if (settled) {
        state.x = state.targetX
        state.y = state.targetY
      }

      writeLook()

      if (!settled) {
        state.frame = window.requestAnimationFrame(tick)
      }
    }

    const scheduleFrame = () => {
      if (!state.frame) {
        state.frame = window.requestAnimationFrame(tick)
      }
    }

    const clearBlinkTimers = () => {
      window.clearTimeout(state.blinkTimer)
      window.clearTimeout(state.blinkCloseTimer)
      window.clearTimeout(state.blinkDoubleTimer)
    }

    const scheduleBlink = (initial = false) => {
      clearBlinkTimers()
      if (motionQuery.matches) return

      const delay = initial ? 1500 : 2600 + Math.random() * 3400

      state.blinkTimer = window.setTimeout(() => {
        if (motionQuery.matches) return
        root.classList.add('is-blinking')

        state.blinkCloseTimer = window.setTimeout(() => {
          root.classList.remove('is-blinking')

          if (Math.random() < 0.22) {
            state.blinkDoubleTimer = window.setTimeout(() => {
              if (motionQuery.matches) return
              root.classList.add('is-blinking')
              state.blinkCloseTimer = window.setTimeout(() => {
                root.classList.remove('is-blinking')
                scheduleBlink()
              }, 112)
            }, 170)
          } else {
            scheduleBlink()
          }
        }, 125)
      }, delay)
    }

    const triggerWave = () => {
      if (motionQuery.matches) return

      window.clearTimeout(state.waveTimer)
      root.classList.remove('is-waving')
      // Restart the one-shot wave cleanly when the pointer re-enters quickly.
      void root.offsetWidth
      root.classList.add('is-waving')
      state.waveTimer = window.setTimeout(() => {
        root.classList.remove('is-waving')
      }, 1580)
    }

    const handlePointerMove = (event) => {
      if (motionQuery.matches || event.pointerType === 'touch') return

      const rect = root.getBoundingClientRect()
      if (!rect.width || !rect.height) return

      const offsetX =
        (event.clientX - (rect.left + rect.width / 2)) / (rect.width * 0.42)
      const offsetY =
        (event.clientY - (rect.top + rect.height * 0.42)) /
        (rect.height * 0.42)

      state.targetX = clamp(offsetX, -1, 1)
      state.targetY = clamp(offsetY, -1, 1)
      scheduleFrame()
    }

    const handlePointerEnter = (event) => {
      if (motionQuery.matches || event.pointerType === 'touch') return

      root.classList.add('is-hovered')
      triggerWave()
    }

    const handlePointerLeave = () => {
      root.classList.remove('is-hovered')
      state.targetX = 0
      state.targetY = 0
      scheduleFrame()
    }

    const handleMotionPreference = () => {
      if (!motionQuery.matches) {
        scheduleBlink(true)
        return
      }

      window.clearTimeout(state.waveTimer)
      clearBlinkTimers()
      if (state.frame) {
        window.cancelAnimationFrame(state.frame)
      }
      state.frame = 0
      state.x = 0
      state.y = 0
      state.targetX = 0
      state.targetY = 0
      writeLook()
      root.classList.remove('is-hovered', 'is-waving', 'is-blinking')
    }

    scheduleBlink(true)

    root.addEventListener('pointerenter', handlePointerEnter)
    root.addEventListener('pointermove', handlePointerMove)
    root.addEventListener('pointerleave', handlePointerLeave)
    motionQuery.addEventListener('change', handleMotionPreference)

    return () => {
      window.clearTimeout(state.waveTimer)
      clearBlinkTimers()
      if (state.frame) {
        window.cancelAnimationFrame(state.frame)
      }
      root.removeEventListener('pointerenter', handlePointerEnter)
      root.removeEventListener('pointermove', handlePointerMove)
      root.removeEventListener('pointerleave', handlePointerLeave)
      motionQuery.removeEventListener('change', handleMotionPreference)
      root.classList.remove('is-hovered', 'is-waving', 'is-blinking')
    }
  }, [])

  return (
    <div className="login-mascot" ref={rootRef} aria-hidden="true">
      <div className="login-mascot__visual">
        <div className="login-mascot__rings">
          <span className="login-mascot__ring-wrap login-mascot__ring-wrap--one">
            <span className="login-mascot__ring login-mascot__ring--one">
              <span className="login-mascot__node login-mascot__node--one" />
            </span>
          </span>

          <span className="login-mascot__ring-wrap login-mascot__ring-wrap--two">
            <span className="login-mascot__ring login-mascot__ring--two" />
          </span>

          <span className="login-mascot__ring-wrap login-mascot__ring-wrap--three">
            <span className="login-mascot__ring login-mascot__ring--three">
              <span className="login-mascot__node login-mascot__node--two" />
            </span>
          </span>

          <span className="login-mascot__particle login-mascot__particle--one" />
          <span className="login-mascot__particle login-mascot__particle--two" />
        </div>

        <div className="login-mascot__float">
          <div className="login-mascot__react">
            <div className="login-robot-tilt">
              <div className="login-robot-stage">
                <svg
                  className="login-flame-svg"
                  viewBox="0 0 760 737"
                  role="presentation"
                  focusable="false"
                >
                  <defs>
                    <radialGradient id={flameAura} cx="0.5" cy="0.42" r="0.62">
                      <stop offset="0" stopColor="rgba(96,224,255,0.46)" />
                      <stop offset="0.48" stopColor="rgba(38,147,255,0.22)" />
                      <stop offset="1" stopColor="rgba(16,84,220,0)" />
                    </radialGradient>

                    <linearGradient id={flameOuter} x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0" stopColor="#f2feff" />
                      <stop offset="0.16" stopColor="#a6f2ff" />
                      <stop offset="0.42" stopColor="#45d1ff" />
                      <stop offset="0.72" stopColor="#1a8efc" />
                      <stop offset="0.92" stopColor="#155cd8" />
                      <stop offset="1" stopColor="rgba(20,74,200,0)" />
                    </linearGradient>

                    <linearGradient id={flameMid} x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0" stopColor="#ffffff" />
                      <stop offset="0.28" stopColor="#e4fcff" />
                      <stop offset="0.58" stopColor="#8ceaff" />
                      <stop offset="0.86" stopColor="#37b8ff" />
                      <stop offset="1" stopColor="rgba(40,155,255,0)" />
                    </linearGradient>

                    <linearGradient id={flameCore} x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0" stopColor="#ffffff" />
                      <stop offset="0.46" stopColor="#f4feff" />
                      <stop offset="0.8" stopColor="rgba(198,248,255,0.88)" />
                      <stop offset="1" stopColor="rgba(140,234,255,0)" />
                    </linearGradient>
                  </defs>

                  <g className="login-flame" transform="translate(251 688)">
                    <ellipse
                      className="login-flame__aura"
                      cx="0"
                      cy="92"
                      rx="62"
                      ry="128"
                      fill={`url(#${flameAura})`}
                    />

                    <g className="login-flame__layers">
                      <path
                        className="login-flame__layer login-flame__layer--outer"
                        d="M -30 0 C -42 34 -38 78 -20 116 C -10 138 -8 162 0 200 C 8 162 10 138 20 116 C 38 78 42 34 30 0 Z"
                        fill={`url(#${flameOuter})`}
                      />
                      <path
                        className="login-flame__layer login-flame__layer--mid"
                        d="M -22 0 C -30 28 -27 64 -14 96 C -7 114 -5 134 0 166 C 5 134 7 114 14 96 C 27 64 30 28 22 0 Z"
                        fill={`url(#${flameMid})`}
                      />
                      <path
                        className="login-flame__layer login-flame__layer--core"
                        d="M -13 0 C -18 21 -16 48 -8 73 C -4 88 -3 104 0 128 C 3 104 4 88 8 73 C 16 48 18 21 13 0 Z"
                        fill={`url(#${flameCore})`}
                      />
                    </g>

                    <g className="login-flame__streaks">
                      <path d="M -32 34 C -36 74 -30 112 -19 146" />
                      <path d="M 32 34 C 36 74 30 112 19 146" />
                    </g>

                    <g className="login-flame__sparks">
                      {FLAME_SPARKS.map((spark, index) => (
                        <circle
                          key={index}
                          className="login-flame__spark"
                          cx={spark.cx}
                          cy={spark.cy}
                          r={spark.r}
                          fill={spark.fill}
                          style={{
                            '--dx': spark.dx,
                            '--dy': spark.dy,
                            animationDuration: spark.dur,
                            animationDelay: spark.delay + 's',
                          }}
                        />
                      ))}
                    </g>
                  </g>
                </svg>

                <img
                  className="login-robot__body"
                  src={robotBody}
                  alt=""
                  draggable="false"
                />
                <img
                  className="login-robot__hand"
                  src={robotHand}
                  alt=""
                  draggable="false"
                />

                <span className="login-robot__eye-glint login-robot__eye-glint--left" />
                <span className="login-robot__eye-glint login-robot__eye-glint--right" />

                <span className="login-robot__eyelid login-robot__eyelid--left" />
                <span className="login-robot__eyelid login-robot__eyelid--right" />

                <img
                  className="login-mascot__logo-img"
                  src={markLogo}
                  alt=""
                  draggable="false"
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

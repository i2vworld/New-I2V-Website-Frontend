import {
  Component,
  lazy,
  Suspense,
  useCallback,
  useEffect,
  useState,
} from 'react'
import logoUrl from '../../assets/brand/i2v-logo.png'
import '../../styles/droneLoader.css'

const DroneScene = lazy(() => import('./DroneScene'))

const NORMAL_MIN_MS = 600
const REDUCED_MIN_MS = 420
const EXIT_MS = 450
const SAFETY_MS = 2600

function supportsWebGL() {
  if (typeof window === 'undefined') {
    return false
  }

  try {
    const canvas = document.createElement('canvas')
    return Boolean(
      window.WebGLRenderingContext &&
        (canvas.getContext('webgl2') || canvas.getContext('webgl')),
    )
  } catch {
    return false
  }
}

function prefersReducedMotion() {
  if (typeof window === 'undefined' || !window.matchMedia) {
    return false
  }

  return window.matchMedia('(prefers-reduced-motion: reduce)').matches
}

function CssDroneFallback() {
  return (
    <div className="i2v-loader__css-drone" aria-hidden="true">
      <span className="i2v-loader__css-shadow" />
      <span className="i2v-loader__css-arm is-a" />
      <span className="i2v-loader__css-arm is-b" />

      <span className="i2v-loader__css-rotor is-1" />
      <span className="i2v-loader__css-rotor is-2" />
      <span className="i2v-loader__css-rotor is-3" />
      <span className="i2v-loader__css-rotor is-4" />

      <span className="i2v-loader__css-body">
        <img src={logoUrl} alt="" />
      </span>

      <span className="i2v-loader__css-camera" />
      <span className="i2v-loader__css-flame is-1" />
      <span className="i2v-loader__css-flame is-2" />
      <span className="i2v-loader__css-flame is-3" />
      <span className="i2v-loader__css-flame is-4" />
    </div>
  )
}

class DroneBoundary extends Component {
  state = { failed: false }

  static getDerivedStateFromError() {
    return { failed: true }
  }

  componentDidCatch() {
    this.props.onFail?.()
  }

  render() {
    if (this.state.failed) {
      return <CssDroneFallback />
    }

    return this.props.children
  }
}

export function DroneLoader() {
  // The public website keeps the branded drone startup sequence.
  return <DroneLoaderInner />
}

function DroneLoaderInner() {
  const [visible, setVisible] = useState(true)
  const [ready, setReady] = useState(false)
  const [sceneSettled, setSceneSettled] = useState(false)
  const [reducedMotion, setReducedMotion] = useState(prefersReducedMotion)
  const [webglAvailable] = useState(supportsWebGL)

  const handleSceneSettled = useCallback(() => setSceneSettled(true), [])
  const canExit = ready && sceneSettled

  useEffect(() => {
    if (!window.matchMedia) {
      return undefined
    }

    const media = window.matchMedia('(prefers-reduced-motion: reduce)')
    const handleChange = (event) => setReducedMotion(event.matches)

    media.addEventListener?.('change', handleChange)
    return () => media.removeEventListener?.('change', handleChange)
  }, [])

  useEffect(() => {
    if (!webglAvailable || reducedMotion) {
      handleSceneSettled()
    }
  }, [handleSceneSettled, reducedMotion, webglAvailable])

  useEffect(() => {
    let cancelled = false

    const readyTimer = window.setTimeout(
      () => {
        if (!cancelled) {
          setReady(true)
        }
      },
      reducedMotion ? REDUCED_MIN_MS : NORMAL_MIN_MS,
    )

    const safetyTimer = window.setTimeout(() => {
      if (!cancelled) {
        setSceneSettled(true)
        setReady(true)
      }
    }, SAFETY_MS)

    return () => {
      cancelled = true
      window.clearTimeout(readyTimer)
      window.clearTimeout(safetyTimer)
    }
  }, [reducedMotion])

  useEffect(() => {
    if (!canExit) {
      return undefined
    }

    const timer = window.setTimeout(() => setVisible(false), EXIT_MS)
    return () => window.clearTimeout(timer)
  }, [canExit])

  useEffect(() => {
    if (!visible) {
      document.body.classList.remove('is-scroll-locked')
      return undefined
    }

    document.body.classList.add('is-scroll-locked')
    return () => document.body.classList.remove('is-scroll-locked')
  }, [visible])

  if (!visible) {
    return null
  }

  return (
    <div
      className={`i2v-loader${canExit ? ' is-leaving' : ''}`}
      role="status"
      aria-live="polite"
      aria-label="Preparing your experience"
    >
      <div className="i2v-loader__ambient" aria-hidden="true" />
      <div className="i2v-loader__grid" aria-hidden="true" />

      <div className="i2v-loader__stage">
        <div className="i2v-loader__drone" aria-hidden="true">
          {webglAvailable && !reducedMotion ? (
            <DroneBoundary onFail={handleSceneSettled}>
              <Suspense fallback={<span className="i2v-loader__dot" />}>
                <DroneScene
                  reducedMotion={reducedMotion}
                  onSettled={handleSceneSettled}
                />
              </Suspense>
            </DroneBoundary>
          ) : (
            <CssDroneFallback />
          )}
        </div>

        <p className="i2v-loader__text">Preparing your experience...</p>

        <span className="i2v-loader__progress" aria-hidden="true">
          <span />
        </span>
      </div>
    </div>
  )
}

import { useEffect } from 'react'
import { BrowserRouter, useLocation } from 'react-router-dom'
import AppRoutes from './routes/AppRoutes'
import { AppErrorBoundary } from './components/AppErrorBoundary'
import { GlowingCursorTrail } from './components/GlowingCursorTrail'
import { DroneLoader } from './components/loading/DroneLoader'

function HashScroll() {
  const { pathname, hash } = useLocation()

  useEffect(() => {
    if (!hash) {
      return undefined
    }

    const id = decodeURIComponent(hash.slice(1))
    const element = document.getElementById(id)

    if (!element) {
      return undefined
    }

    const reducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)',
    ).matches

    const frame = requestAnimationFrame(() => {
      element.scrollIntoView({
        behavior: reducedMotion ? 'auto' : 'smooth',
        block: 'start',
      })
    })

    return () => cancelAnimationFrame(frame)
  }, [pathname, hash])

  return null
}

function AppShell() {
  const { pathname } = useLocation()

  return (
    <AppErrorBoundary resetKey={pathname} fullPage>
      <AppRoutes />
      <HashScroll />
    </AppErrorBoundary>
  )
}

function GlobalCursorEffects() {
  return <GlowingCursorTrail />
}

export default function App() {
  return (
    <>
      <BrowserRouter>
        <AppShell />
        <GlobalCursorEffects />
      </BrowserRouter>
      <DroneLoader />
    </>
  )
}

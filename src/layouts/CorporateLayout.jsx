import { useEffect } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import { AppErrorBoundary } from '../components/AppErrorBoundary'
import { NetworkStatusBanner } from '../components/ui'
import { RobotAssistant } from '../components/public/RobotAssistant'
import { SiteFooter } from '../components/public/SiteFooter'
import { SiteNavbar } from '../components/public/SiteNavbar'

function ScrollManager() {
  const { pathname, hash } = useLocation()

  useEffect(() => {
    if (hash) {
      return
    }

    window.scrollTo({ top: 0, behavior: 'auto' })
  }, [pathname, hash])

  return null
}

// Reserved integration point for the future i2v chatbox.
function openAssistant() {}

export default function CorporateLayout() {
  const { pathname } = useLocation()

  return (
    <div className="ph-site">
      <a className="skip-link" href="#main-content">
        Skip to content
      </a>

      <ScrollManager />
      <SiteNavbar />
      <NetworkStatusBanner />

      <main id="main-content" className="ph-main">
        <AppErrorBoundary resetKey={pathname}>
          <Outlet />
        </AppErrorBoundary>
      </main>

      <SiteFooter />
      <RobotAssistant onOpen={openAssistant} />
    </div>
  )
}

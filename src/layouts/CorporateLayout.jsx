import { useEffect, useRef, useState } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import { AppErrorBoundary } from '../components/AppErrorBoundary'
import { ChatWidget } from '../components/chatbot/ChatWidget'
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

export default function CorporateLayout() {
  const { pathname } = useLocation()
  const [chatOpen, setChatOpen] = useState(false)
  const launcherRef = useRef(null)

  const handleAssistantToggle = () => {
    setChatOpen((isOpen) => !isOpen)
    return false
  }

  const handleAssistantClose = () => {
    setChatOpen(false)
    window.requestAnimationFrame(() => {
      launcherRef.current?.focus({ preventScroll: true })
    })
  }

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
      <RobotAssistant
        onOpen={handleAssistantToggle}
        isOpen={chatOpen}
        controlsId="i2v-chat-panel"
        buttonRef={launcherRef}
      />
      <ChatWidget open={chatOpen} onClose={handleAssistantClose} />
    </div>
  )
}

import { useEffect, useState } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import { Menu, X } from 'lucide-react'
import navLogo from '../../assets/brand/i2v-full-logo.png'
import { company } from '../../content/company'
import { employeeLogin } from '../../content/employeeAccess'
import { WhatsAppIcon } from './WhatsAppIcon'

const navItems = [
  { label: 'Home', to: '/', end: true },
  { label: 'About Us', to: '/about' },
  { label: 'Services', to: '/services' },
  { label: 'Client', to: '/clients' },
  { label: 'Careers', to: '/careers' },
  { label: 'Contact Us', to: '/contact' },
]

export function SiteNavbar() {
  const [menu, setMenu] = useState(false)
  const { pathname } = useLocation()

  useEffect(() => {
    setMenu(false)
  }, [pathname])

  const closeMenu = () => setMenu(false)

  const navLinkClass = ({ isActive }) =>
    `ph-nav-link${isActive ? ' ph-nav-link--active' : ''}`

  const renderLinks = (onClick) =>
    navItems.map((item) => (
      <NavLink
        key={item.label}
        to={item.to}
        end={item.end}
        className={navLinkClass}
        onClick={onClick}
      >
        {item.label}
      </NavLink>
    ))

  const renderLogin = (onClick) => {
    if (!employeeLogin.path) {
      return (
        <span
          className="ph-nav-auth ph-nav-auth--pending"
          aria-disabled="true"
          title="Employee login route pending — authentication not connected"
          data-employee-login="pending"
        >
          {employeeLogin.label}
        </span>
      )
    }

    if (employeeLogin.path.startsWith('/')) {
      return (
        <Link
          to={employeeLogin.path}
          className="ph-nav-auth"
          onClick={onClick}
          data-employee-login="link"
        >
          {employeeLogin.label}
        </Link>
      )
    }

    return (
      <a
        href={employeeLogin.path}
        className="ph-nav-auth"
        onClick={onClick}
        data-employee-login="link"
      >
        {employeeLogin.label}
      </a>
    )
  }

  const renderWhatsApp = (onClick) => (
    <a
      href={company.whatsappUrl}
      className="ph-nav-whatsapp"
      aria-label="Chat with i2v on WhatsApp"
      title="Chat with i2v on WhatsApp"
      target="_blank"
      rel="noopener noreferrer"
      onClick={onClick}
    >
      <WhatsAppIcon />
      <span>WhatsApp</span>
    </a>
  )

  return (
    <>
      <header className="ph-nav">
        <Link
          to="/"
          className="ph-brand"
          aria-label="I2V Consultancy home"
          onClick={() => {
            closeMenu()
            if (pathname === '/') {
              window.scrollTo({ top: 0, behavior: 'smooth' })
            }
          }}
        >
          <img src={navLogo} alt="I2V Consultancy" />
        </Link>

        <div className="ph-nav-panel">
          <nav aria-label="Primary navigation">{renderLinks()}</nav>
          <div className="ph-nav-actions">
            {renderLogin()}
            {renderWhatsApp()}
          </div>
          <button
            type="button"
            className="ph-menu"
            aria-label={menu ? 'Close navigation' : 'Open navigation'}
            aria-expanded={menu}
            onClick={() => setMenu((open) => !open)}
          >
            {menu ? <X /> : <Menu />}
          </button>
        </div>
      </header>

      {menu ? (
        <div className="ph-mobile-nav">
          {renderLinks(closeMenu)}
          <div className="ph-mobile-nav__actions">
            {renderWhatsApp(closeMenu)}
          </div>
        </div>
      ) : null}
    </>
  )
}

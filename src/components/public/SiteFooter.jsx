import { Link } from 'react-router-dom'
import { Mail, MapPin, Phone } from 'lucide-react'
import brandLogo from '../../assets/brand/i2v-logo.png'
import { company, serviceCategories } from '../../content/company'
import { SocialIcon } from './SocialIcon'
import { WhatsAppIcon } from './WhatsAppIcon'

const quickLinks = [
  { label: 'Home', to: '/' },
  { label: 'About Us', to: '/about' },
  { label: 'Services', to: '/services' },
  { label: 'Client', to: '/clients' },
  { label: 'Careers', to: '/careers' },
  { label: 'Contact Us', to: '/contact' },
]

const socialItems = [
  { id: 'whatsapp', label: 'WhatsApp', url: company.whatsappUrl },
  ...company.socials,
]

export function SiteFooter() {
  const year = new Date().getFullYear()

  return (
    <footer className="ph-footer">
      <div className="ph-footer__inner">
        <div className="ph-footer__grid">
          <div className="ph-footer__brand">
            <div className="ph-footer__brand-row">
              <Link
                to="/"
                className="ph-footer__logo"
                aria-label="I2V Consultancy home"
              >
                <img src={brandLogo} alt="I2V Consultancy" />
              </Link>
              <div className="ph-footer__brand-copy">
                <span className="ph-footer__brand-name">Idea to Value</span>
                <span className="ph-footer__brand-legal">
                  Consulting Private Limited
                </span>
              </div>
            </div>

            <p className="ph-footer__intro">{company.intro}</p>
            <p className="ph-footer__positioning">{company.positioning}</p>
            <p className="ph-footer__meta">
              STRATEGY TO EXECUTION · FOUNDED {company.founded}
            </p>
          </div>

          <div className="ph-footer__column">
            <h2 className="ph-footer__heading">QUICK LINKS</h2>
            <ul className="ph-footer__links">
              {quickLinks.map((item) => (
                <li key={item.label}>
                  <Link to={item.to}>{item.label}</Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="ph-footer__column">
            <h2 className="ph-footer__heading">OUR SERVICES</h2>
            <ul className="ph-footer__links">
              {serviceCategories.map((service) => (
                <li key={service.id}>
                  <Link to={`/services#${service.id}`}>{service.title}</Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="ph-footer__column ph-footer__column--contact">
            <h2 className="ph-footer__heading">CONTACT</h2>
            <address className="ph-footer__contact">
              <div className="ph-footer__contact-row">
                <span className="ph-footer__contact-icon" aria-hidden="true">
                  <MapPin size={16} strokeWidth={1.8} />
                </span>
                <span>{company.addressLines.join(' ')}</span>
              </div>
              <div className="ph-footer__contact-row">
                <span className="ph-footer__contact-icon" aria-hidden="true">
                  <Mail size={16} strokeWidth={1.8} />
                </span>
                <a href={`mailto:${company.email}`}>{company.email}</a>
              </div>
              <div className="ph-footer__contact-row">
                <span className="ph-footer__contact-icon" aria-hidden="true">
                  <Phone size={16} strokeWidth={1.8} />
                </span>
                <a href={`tel:${company.phoneHref}`}>{company.phone}</a>
              </div>
            </address>

            <div className="ph-footer__socials" aria-label="Social media">
              {socialItems.map((social) =>
                social.url ? (
                  <a
                    key={social.id}
                    href={social.url}
                    className={`ph-footer__social-link ph-footer__social-link--${social.id}`}
                    aria-label={
                      social.id === 'whatsapp'
                        ? `Chat with ${company.name} on WhatsApp`
                        : `i2v on ${social.label}`
                    }
                    title={social.label}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    {social.id === 'whatsapp' ? (
                      <WhatsAppIcon size={25} />
                    ) : (
                      <SocialIcon platform={social.id} size={22} />
                    )}
                  </a>
                ) : (
                  <span
                    key={social.id}
                    className={`ph-footer__social-link ph-footer__social-link--${social.id} is-disabled`}
                    role="img"
                    aria-label={`${social.label} link pending approval`}
                    title={`${social.label} — official profile URL pending`}
                    data-social-integration={social.id}
                  >
                    <SocialIcon platform={social.id} size={22} />
                  </span>
                ),
              )}
            </div>
          </div>
        </div>

        <div className="ph-footer__bottom">
          <p>
            © {year} {company.name}. All Rights Reserved.
          </p>
        </div>
      </div>
    </footer>
  )
}

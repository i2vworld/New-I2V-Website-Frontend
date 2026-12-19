import { Link } from 'react-router-dom'
import navLogo from '../../assets/brand/i2v-full-logo.png'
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

export function SiteFooter() {
  const year = new Date().getFullYear()

  return (
    <footer className="ph-footer">
      <div className="ph-footer__inner">
        <div className="ph-footer__grid">
          <div className="ph-footer__brand">
            <Link to="/" className="ph-footer__logo" aria-label="I2V Consultancy home">
              <img src={navLogo} alt="I2V Consultancy" />
            </Link>
            <p className="ph-footer__intro">{company.intro}</p>
            <p className="ph-footer__positioning">{company.positioning}</p>
            <p className="ph-footer__meta">
              Strategy to execution · Founded {company.founded}
            </p>

            <div className="ph-footer__socials" aria-label="Social media">
              {company.socials.map((social) =>
                social.url ? (
                  <a
                    key={social.id}
                    href={social.url}
                    className={`ph-footer__social-link ph-footer__social-link--${social.id}`}
                    aria-label={`i2v on ${social.label}`}
                    title={social.label}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <SocialIcon platform={social.id} />
                  </a>
                ) : (
                  <span
                    key={social.id}
                    className={`ph-footer__social-link ph-footer__social-link--${social.id} is-disabled`}
                    aria-label={`${social.label} link pending approval`}
                    title={`${social.label} — official profile URL pending`}
                    data-social-integration={social.id}
                  >
                    <SocialIcon platform={social.id} />
                  </span>
                ),
              )}
            </div>
          </div>

          <div className="ph-footer__column">
            <h2 className="ph-footer__heading">Quick Links</h2>
            <ul className="ph-footer__links">
              {quickLinks.map((item) => (
                <li key={item.label}>
                  <Link to={item.to}>{item.label}</Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="ph-footer__column">
            <h2 className="ph-footer__heading">Our Services</h2>
            <ul className="ph-footer__links">
              {serviceCategories.map((service) => (
                <li key={service.id}>
                  <Link to={`/services#${service.id}`}>{service.title}</Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="ph-footer__column">
            <h2 className="ph-footer__heading">Contact</h2>
            <address className="ph-footer__contact">
              {company.addressLines.map((line) => (
                <span key={line}>{line}</span>
              ))}
              <a href={`mailto:${company.email}`}>{company.email}</a>
              <a href={`tel:${company.phoneHref}`}>{company.phone}</a>
              <a
                className="ph-footer__whatsapp"
                href={company.whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`Chat with ${company.name} on WhatsApp`}
              >
                <WhatsAppIcon size={16} />
                WhatsApp
              </a>
            </address>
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

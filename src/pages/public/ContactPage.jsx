import { Link } from 'react-router-dom'
import { Mail, MapPin, Phone } from 'lucide-react'
import { SectionHeading } from '../../components/public/SectionHeading'
import { ContactForm } from '../../components/public/ContactForm'
import { Reveal } from '../../components/public/Reveal'
import { WhatsAppIcon } from '../../components/public/WhatsAppIcon'
import { company } from '../../content/company'
import { useReferenceMetadata } from '../../lib/useReferenceMetadata'

const mapQuery = encodeURIComponent(company.address)
const mapHref = `https://www.google.com/maps/search/?api=1&query=${mapQuery}`
const mapEmbed = `https://www.google.com/maps?q=${mapQuery}&output=embed`

export default function ContactPage() {
  useReferenceMetadata({
    title: 'Contact Us | i2v Consultancy',
    description:
      'Contact i2v Consultancy by email, phone or WhatsApp to discuss market, execution, capability or digital transformation challenges.',
  })

  return (
    <div className="pg-page">
      <header className="pg-intro pg-intro--contact">
        <div className="pg-shell pg-contact-intro">
          <div>
            <p className="pg-eyebrow">CONTACT US</p>
            <h1 className="pg-display">
              Start with the right <em>conversation.</em>
            </h1>
            <p className="pg-lead">
              Tell us about the market, execution, capability or digital
              challenge holding back your next stage of growth. We will help you
              identify the right next step.
            </p>
          </div>

          <aside className="pg-quick-card">
            <p className="pg-eyebrow">DIRECT LINES</p>
            <p className="pg-quick-card__name">{company.name}</p>
            <a href={`mailto:${company.email}`} className="pg-quick-row">
              <Mail aria-hidden="true" />
              <span>
                <small>Email</small>
                {company.email}
              </span>
            </a>
            <a href={`tel:${company.phoneHref}`} className="pg-quick-row">
              <Phone aria-hidden="true" />
              <span>
                <small>Phone</small>
                {company.phone}
              </span>
            </a>
            <a
              href={company.whatsappUrl}
              className="pg-quick-row pg-quick-row--whatsapp"
              target="_blank"
              rel="noopener noreferrer"
            >
              <WhatsAppIcon />
              <span>
                <small>WhatsApp</small>
                Chat with the i2v team
              </span>
            </a>
          </aside>
        </div>
      </header>

      <section className="pg-section pg-section--light">
        <div className="pg-shell">
          <Reveal>
            <SectionHeading
              eyebrow="CONTACT INFORMATION"
              title={
                <>
                  The right people. The right <em>starting point.</em>
                </>
              }
              description="Use the verified i2v contact channels below for a direct conversation with our team."
            />
            <div className="pg-grid pg-grid--3 pg-contact-cards">
              <article className="pg-card pg-contact-card">
                <span className="pg-icon">
                  <MapPin aria-hidden="true" />
                </span>
                <h3 className="pg-card__title">Visit us</h3>
                <address className="pg-card__text">
                  {company.addressLines.map((line) => (
                    <span key={line}>{line}</span>
                  ))}
                </address>
                <a
                  className="pg-link pg-card__footer"
                  href={mapHref}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  View location <span aria-hidden="true">→</span>
                </a>
              </article>

              <article className="pg-card pg-contact-card">
                <span className="pg-icon">
                  <Mail aria-hidden="true" />
                </span>
                <h3 className="pg-card__title">Email</h3>
                <a className="pg-contact-card__value" href={`mailto:${company.email}`}>
                  {company.email}
                </a>
                <p className="pg-card__text">
                  For enquiries, introductions and partnership conversations.
                </p>
              </article>

              <article className="pg-card pg-contact-card">
                <span className="pg-icon">
                  <Phone aria-hidden="true" />
                </span>
                <h3 className="pg-card__title">Call or WhatsApp</h3>
                <div className="pg-contact-card__channels">
                  <a
                    className="pg-contact-card__value"
                    href={`tel:${company.phoneHref}`}
                  >
                    {company.phone}
                  </a>
                  <a
                    className="pg-contact-card__whatsapp"
                    href={company.whatsappUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <WhatsAppIcon size={16} />
                    WhatsApp
                  </a>
                </div>
                <p className="pg-card__text">
                  Speak directly with the i2v team during business hours, or
                  start a conversation on WhatsApp.
                </p>
              </article>
            </div>
          </Reveal>
        </div>
      </section>

      <section className="pg-section pg-section--cream" id="contact-form">
        <div className="pg-shell pg-contact-layout">
          <Reveal>
            <SectionHeading
              eyebrow="ENQUIRY FORM"
              title={
                <>
                  Share the <em>context.</em>
                </>
              }
              description="Required fields are marked with an asterisk. The form validates locally before preparing your enquiry."
            />
            <div className="pg-contact-note">
              <p>
                No contact delivery API is configured in this build. After
                validation, your enquiry can be sent through the verified email
                or WhatsApp channels.
              </p>
              <div className="pg-contact-note__links">
                <a href={`mailto:${company.email}`}>{company.email}</a>
                <a
                  href={company.whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  WhatsApp
                </a>
              </div>
            </div>
          </Reveal>

          <Reveal className="pg-contact-form-column" delay={80}>
            <ContactForm />
          </Reveal>
        </div>
      </section>

      <section className="pg-section pg-section--light">
        <div className="pg-shell pg-location">
          <Reveal>
            <SectionHeading
              eyebrow="OUR LOCATION"
              title={
                <>
                  Hyderabad, <em>India.</em>
                </>
              }
              description="Office location and map based on the address currently listed for i2v."
            />
            <address className="pg-location__address">
              {company.addressLines.map((line) => (
                <span key={line}>{line}</span>
              ))}
            </address>
            <a
              className="ph-btn ph-red"
              href={mapHref}
              target="_blank"
              rel="noopener noreferrer"
            >
              Open in Google Maps
            </a>
          </Reveal>

          <Reveal className="pg-map" delay={80}>
            <iframe
              title="i2v Consultancy office location"
              src={mapEmbed}
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
            />
          </Reveal>
        </div>
      </section>

      <section className="pg-cta">
        <div className="pg-shell pg-cta__inner">
          <p className="pg-eyebrow">READY WHEN YOU ARE</p>
          <h2>
            Let&apos;s find the shortest path from <em>idea to value.</em>
          </h2>
          <div className="pg-actions pg-actions--center">
            <a className="ph-btn ph-red" href={`mailto:${company.email}`}>
              Email i2v
            </a>
            <a
              className="ph-btn ph-whatsapp"
              href={company.whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
            >
              <WhatsAppIcon size={17} />
              WhatsApp
            </a>
            <Link className="ph-btn ph-ghost" to="/services">
              Explore services
            </Link>
          </div>
        </div>
      </section>
    </div>
  )
}

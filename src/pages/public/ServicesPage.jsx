import { Link } from 'react-router-dom'
import { SectionHeading } from '../../components/public/SectionHeading'
import { ServiceCard } from '../../components/public/ServiceCard'
import { Reveal } from '../../components/public/Reveal'
import {
  company,
  companyValues,
  executionApproach,
  serviceCategories,
} from '../../content/company'
import { serviceImages } from '../../content/companyMedia'
import { useReferenceMetadata } from '../../lib/useReferenceMetadata'

const modes = [
  {
    number: '01',
    title: 'Consulting',
    description:
      'Go-to-market strategy and digital transformation that connect market opportunity with the decisions teams need to make.',
  },
  {
    number: '02',
    title: 'Capability',
    description:
      'Field, technical and commercial capability building that helps teams execute with confidence.',
  },
  {
    number: '03',
    title: 'Execution',
    description:
      'Managed field services, farmer engagement and drone-enabled operations delivered with governance at the last mile.',
  },
]

export default function ServicesPage() {
  useReferenceMetadata({
    title: 'Services | i2v Consultancy',
    description:
      'Explore i2v services across go-to-market strategy, digital transformation, staffing, capability building, farmer engagement and drone-enabled agricultural services.',
  })

  return (
    <div className="pg-page">
      <header className="pg-intro pg-intro--services">
        <div className="pg-shell pg-services-intro">
          <div className="pg-services-intro__copy">
            <p className="pg-eyebrow">SERVICES</p>
            <h1 className="pg-display">
              From market choice to <em>last&#8209;mile delivery.</em>
            </h1>
            <p className="pg-lead">
              {company.positioning} Six connected capabilities move from market
              opportunity to measurable business impact.
            </p>
            <div className="pg-actions">
              <Link className="ph-btn ph-red" to="/contact">
                Discuss your challenge
              </Link>
              <Link className="pg-btn-outline pg-btn-outline--light" to="/about">
                About i2v
              </Link>
            </div>
          </div>

          <nav className="pg-services-index" aria-label="Service index">
            {serviceCategories.map((service) => (
              <a key={service.id} href={`#${service.id}`}>
                <span>{service.number}</span>
                <strong>{service.title}</strong>
              </a>
            ))}
          </nav>
        </div>
      </header>

      <section className="pg-section pg-section--light">
        <div className="pg-shell">
          <Reveal>
            <SectionHeading
              eyebrow="SERVICES OVERVIEW"
              title={
                <>
                  One partner across <em>consulting, capability and execution.</em>
                </>
              }
              description="Engagements combine advisory, capability and on-ground delivery rather than stopping at recommendations."
            />
            <div className="pg-grid pg-grid--3">
              {modes.map((mode) => (
                <article key={mode.number} className="pg-mode">
                  <span className="pg-index">{mode.number}</span>
                  <h3>{mode.title}</h3>
                  <p>{mode.description}</p>
                </article>
              ))}
            </div>
          </Reveal>
        </div>
      </section>

      <section className="pg-section pg-section--cream">
        <div className="pg-shell">
          <Reveal>
            <SectionHeading
              eyebrow="SIX CONNECTED CAPABILITIES"
              title={
                <>
                  Built for agri-businesses that need <em>sharper execution.</em>
                </>
              }
              description="Each service can stand alone or combine into an integrated strategy-to-execution programme."
            />
            <div className="pg-grid pg-grid--3">
              {serviceCategories.map((service) => (
                <ServiceCard key={service.id} service={service} />
              ))}
            </div>
          </Reveal>
        </div>
      </section>

      <div className="pg-service-details">
        {serviceCategories.map((service, index) => {
          const image = serviceImages[service.id]
          const isReversed = index % 2 === 1

          return (
            <section
              key={service.id}
              id={service.id}
              className={`pg-service-detail${isReversed ? ' is-reversed' : ''}`}
            >
              <div className="pg-shell pg-service-detail__inner">
                <Reveal className="pg-service-detail__media">
                  {image ? (
                    <img
                      src={image}
                      alt={service.title}
                      loading="lazy"
                      decoding="async"
                    />
                  ) : (
                    <div className="pg-service-detail__panel">
                      <span>{service.number}</span>
                      <p>Integrated campaign design and field activation</p>
                    </div>
                  )}
                </Reveal>

                <Reveal
                  className="pg-service-detail__content"
                  delay={80}
                >
                  <span className="pg-index">{service.number}</span>
                  <h2>{service.title}</h2>
                  <p className="pg-service-detail__summary">
                    {service.summary}
                  </p>
                  <div className="pg-chip-list">
                    {service.capabilities.map((capability) => (
                      <span key={capability}>{capability}</span>
                    ))}
                  </div>
                  <Link className="ph-btn ph-red" to="/contact">
                    Discuss this service
                  </Link>
                </Reveal>
              </div>
            </section>
          )
        })}
      </div>

      <section className="pg-section pg-section--dark pg-approach" id="approach">
        <div className="pg-shell">
          <Reveal>
            <SectionHeading
              eyebrow="OUR EXECUTION APPROACH"
              title={
                <>
                  A structured path from <em>opportunity to outcome.</em>
                </>
              }
              light
              description="Every engagement follows a disciplined operating rhythm that connects insight, design, field mobilisation and continuous improvement."
            />
            <div className="pg-steps">
              {executionApproach.map(([number, title, description]) => (
                <div key={number} className="pg-step">
                  <span>{number}</span>
                  <h3>{title}</h3>
                  <p>{description}</p>
                </div>
              ))}
            </div>
          </Reveal>
        </div>
      </section>

      <section className="pg-section pg-section--cream" id="why-i2v">
        <div className="pg-shell">
          <Reveal>
            <SectionHeading
              eyebrow="WHY CHOOSE I2V"
              title={
                <>
                  Built for organisations that need{' '}
                  <em>more than recommendations.</em>
                </>
              }
              description="The strengths below come from how i2v works, not from a generic consulting playbook."
            />
            <div className="pg-grid pg-grid--3">
              {companyValues.map((value, index) => (
                <article key={value} className="pg-card pg-value-card">
                  <span className="pg-index">
                    {String(index + 1).padStart(2, '0')}
                  </span>
                  <h3 className="pg-card__title">{value}</h3>
                </article>
              ))}
            </div>
          </Reveal>
        </div>
      </section>

      <section className="pg-cta">
        <div className="pg-shell pg-cta__inner">
          <p className="pg-eyebrow">LET&apos;S GET STARTED</p>
          <h2>
            Ready to move from plan to <em>measurable execution?</em>
          </h2>
          <div className="pg-actions pg-actions--center">
            <Link className="ph-btn ph-red" to="/contact">
              Start a conversation
            </Link>
            <Link className="ph-btn ph-ghost" to="/clients">
              Client insights
            </Link>
          </div>
        </div>
      </section>
    </div>
  )
}

import { Link } from 'react-router-dom'
import { Check } from 'lucide-react'
import { SectionHeading } from '../../components/public/SectionHeading'
import { GalleryGrid } from '../../components/public/GalleryGrid'
import { ServiceCard } from '../../components/public/ServiceCard'
import { Reveal } from '../../components/public/Reveal'
import {
  company,
  companyValues,
  executionApproach,
  serviceCategories,
} from '../../content/company'
import { frameworkImage, aboutGalleryImages } from '../../content/companyMedia'
import { useReferenceMetadata } from '../../lib/useReferenceMetadata'

const facts = [
  ['Founded', '2015'],
  ['Headquarters', 'Hyderabad, India'],
  ['Focus', 'Agri-input and allied industries'],
  ['Execution footprint', '22 states'],
]

const storyPoints = [
  'Deep agri-market experience across the value chain.',
  'Strategy-to-execution ownership from diagnosis to delivery.',
  'People, process and technology designed as one system.',
  'Field control that keeps business intent alive at the last mile.',
]

export default function AboutPage() {
  useReferenceMetadata({
    title: 'About Us | i2v Consultancy',
    description:
      'Learn about i2v Consultancy, our mission, vision, values and strategy-to-execution approach for agri-businesses.',
  })

  return (
    <div className="pg-page">
      <header className="pg-intro pg-intro--about">
        <div className="pg-shell pg-about-intro">
          <div className="pg-about-intro__copy">
            <p className="pg-eyebrow">ABOUT I2V</p>
            <h1 className="pg-display">
              A consulting partner built for the <em>field.</em>
            </h1>
            <p className="pg-lead">{company.intro}</p>
            <div className="pg-actions">
              <Link className="ph-btn ph-red" to="/contact">
                Talk to our team
              </Link>
              <Link className="pg-btn-outline" to="/services">
                Explore services
              </Link>
            </div>
          </div>

          <dl className="pg-fact-grid">
            {facts.map(([label, value]) => (
              <div key={label}>
                <dt>{label}</dt>
                <dd>{value}</dd>
              </div>
            ))}
          </dl>
        </div>
      </header>

      <section id="gallery" className="pg-section pg-section--light">
        <div className="pg-shell">
          <Reveal>
            <SectionHeading
              eyebrow="GALLERY"
              title={
                <>
                  Inside i2v. <em>In the field.</em>
                </>
              }
              description="Approved photographs from our teams, field operations and technology. Select an image to open the gallery."
            />
            <GalleryGrid images={aboutGalleryImages} />
          </Reveal>
        </div>
      </section>

      <section className="pg-section pg-section--cream">
        <div className="pg-shell pg-story">
          <div className="pg-story__content">
            <Reveal className="pg-story__heading">
              <SectionHeading
                eyebrow="ABOUT I2V"
                title={
                  <>
                    Strategy is only the beginning.{' '}
                    <em>Execution is where value is created.</em>
                  </>
                }
              />
            </Reveal>

            <Reveal className="pg-story__body" delay={80}>
              <p className="pg-story__lead">
                {company.focus} We help agri-businesses make sharper market
                choices, build stronger execution capabilities and create
                measurable impact.
              </p>
              <p>
                {company.positioning} Our work connects strategy, people,
                process, technology and on-ground governance so the original
                business intent survives all the way to the last mile.
              </p>

              <ul className="pg-check-list">
                {storyPoints.map((point) => (
                  <li key={point}>
                    <span className="pg-check-list__icon" aria-hidden="true">
                      <Check />
                    </span>
                    {point}
                  </li>
                ))}
              </ul>
            </Reveal>
          </div>

          <Reveal className="pg-story__figure" delay={120}>
            <figure className="pg-figure">
              <img
                src={frameworkImage}
                alt="I2V integrated transformation framework connecting product, process and people"
                loading="lazy"
                decoding="async"
              />
              <figcaption>
                The I2V transformation model: product, process and people,
                enabled by technology and execution intelligence.
              </figcaption>
            </figure>
          </Reveal>
        </div>
      </section>

      <section className="pg-section pg-section--light" id="mission">
        <div className="pg-shell pg-mission">
          <Reveal>
            <p className="pg-eyebrow">OUR MISSION</p>
            <h2 className="pg-statement">{company.mission}</h2>
          </Reveal>

          <Reveal className="pg-mission__side" delay={80}>
            <p>
              We work alongside agri-businesses to build the systems,
              capability and field discipline that turn strategy into
              measurable progress.
            </p>
            <div className="pg-principles">
              {executionApproach.slice(0, 3).map(([number, title, text]) => (
                <div key={number} className="pg-principle">
                  <span>{number}</span>
                  <div>
                    <h3>{title}</h3>
                    <p>{text}</p>
                  </div>
                </div>
              ))}
            </div>
          </Reveal>
        </div>
      </section>

      <section className="pg-vision" id="vision">
        <div className="pg-shell pg-vision__inner">
          <Reveal>
            <p className="pg-eyebrow">OUR VISION</p>
            <p className="pg-vision__quote">
              Where Product, Process and People power{' '}
              <em>sustainable growth.</em>
            </p>
            <div className="pg-vision__words" aria-hidden="true">
              <span>Product</span>
              <span>Process</span>
              <span>People</span>
            </div>
            <p className="pg-vision__note">
              Your Vision. Our Partnership. Measurable Progress.
            </p>
          </Reveal>
        </div>
      </section>

      <section className="pg-section pg-section--cream" id="values">
        <div className="pg-shell">
          <Reveal>
            <SectionHeading
              eyebrow="CORE VALUES"
              title={
                <>
                  The principles behind <em>every engagement.</em>
                </>
              }
              description="These values shape how i2v diagnoses problems, designs solutions and runs delivery in the field."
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

      <section className="pg-section pg-section--light" id="capabilities">
        <div className="pg-shell">
          <Reveal>
            <SectionHeading
              eyebrow="CAPABILITIES & STRENGTHS"
              title={
                <>
                  One partner across consulting, capability and{' '}
                  <em>execution.</em>
                </>
              }
              description="Six connected capabilities support the journey from market opportunity to measurable business impact."
            />
            <div className="pg-grid pg-grid--3">
              {serviceCategories.map((service) => (
                <ServiceCard key={service.id} service={service} />
              ))}
            </div>
          </Reveal>
        </div>
      </section>

      <section className="pg-cta">
        <div className="pg-shell pg-cta__inner">
          <p className="pg-eyebrow">FROM IDEA TO VALUE</p>
          <h2>
            Let&apos;s build what moves your business <em>forward.</em>
          </h2>
          <div className="pg-actions pg-actions--center">
            <Link className="ph-btn ph-red" to="/contact">
              Start a conversation
            </Link>
            <Link className="ph-btn ph-ghost" to="/services">
              Explore services
            </Link>
          </div>
        </div>
      </section>
    </div>
  )
}

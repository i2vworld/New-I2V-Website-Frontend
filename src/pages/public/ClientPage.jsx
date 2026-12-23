import { Link } from 'react-router-dom'
import { SectionHeading } from '../../components/public/SectionHeading'
import { Reveal } from '../../components/public/Reveal'
import { clientInsights, company } from '../../content/company'
import { useReferenceMetadata } from '../../lib/useReferenceMetadata'

// Verified public client information from https://i2vworld.com/clients
// (published partnership details and engagement highlights).
const publishedClient = {
  name: 'Bayer CropScience',
  category: 'Strategic Agri Partner',
  industry: 'Agri-input ecosystem',
  summary:
    'Bayer CropScience has been a valued client of I2V for nearly 10 years. Over this period, we have partnered across multiple seasons and projects to strengthen field execution, farmer engagement, and Go-To-Market initiatives.',
  mandate:
    'We are proud to continue this relationship in the current financial year, with a fresh project mandate that further deepens our collaboration in the agri-input ecosystem.',
}

const engagementHighlights = [
  'Long-term partnership spanning ~10 years.',
  'Field marketing and execution support.',
  'Farmer and channel engagement programs.',
  'New project awarded again this financial year.',
]

const clientFocusAreas = [
  'Agri-input ecosystem',
  'Go-To-Market',
  'Field execution',
  'Farmer engagement',
  'Channel engagement',
  'Digital transformation',
]

const portfolioNote =
  'More client stories and case studies will be added as we expand our portfolio of transformation and execution partnerships.'

const footprint = [
  ['2015', 'FOUNDED'],
  ['1,000+', 'FIELD OFFICERS'],
  ['22', 'STATES'],
  ['360°', 'STRATEGY TO EXECUTION'],
]

export default function ClientPage() {
  useReferenceMetadata({
    title: 'Client | i2v Consultancy',
    description:
      'Explore i2v client relationships, including our published partnership with Bayer CropScience, and the execution approach behind our work.',
  })

  return (
    <div className="pg-page">
      <header className="pg-intro pg-intro--client">
        <div className="pg-shell pg-client-intro">
          <div>
            <p className="pg-eyebrow">CLIENT</p>
            <h1 className="pg-display">
              Partnerships measured by what happens in the{' '}
              <em>field.</em>
            </h1>
            <p className="pg-lead">
              {company.positioning} Our client relationships are built on trust,
              performance, and continuity — including nearly 10 years of
              partnership with Bayer CropScience.
            </p>
            <div className="pg-actions">
              <Link className="ph-btn ph-red" to="/contact">
                Discuss a partnership
              </Link>
              <Link
                className="pg-btn-outline pg-btn-outline--light"
                to="/services"
              >
                Explore services
              </Link>
            </div>
          </div>

          <aside className="pg-client-note">
            <p className="pg-eyebrow">FEATURED PARTNERSHIP</p>
            <p>
              Bayer CropScience has been a valued client of I2V for nearly 10
              years, with a fresh project mandate in the current financial year.
            </p>
            <span className="pg-status">Strategic Agri Partner</span>
          </aside>
        </div>
      </header>

      <section className="pg-section pg-section--light">
        <div className="pg-shell">
          <Reveal>
            <SectionHeading
              eyebrow="CLIENT PORTFOLIO"
              title={
                <>
                  Trusted where <em>execution matters.</em>
                </>
              }
              description="We partner with leading organisations to drive Go-To-Market, execution, and digital transformation outcomes in the agri domain."
            />

            <div className="pg-client-portfolio">
              <article className="pg-client-card">
                <div className="pg-client-card__top">
                  <span className="pg-tag">CLIENT 01</span>
                  <span className="pg-client-card__industry">
                    {publishedClient.industry}
                  </span>
                </div>

                <div className="pg-client-card__identity">
                  <p className="pg-client-card__label">Featured Client</p>
                  <h3 className="pg-client-card__name">
                    {publishedClient.name}
                  </h3>
                  <p className="pg-client-card__category">
                    {publishedClient.category}
                  </p>
                </div>

                <div className="pg-client-card__body">
                  <p className="pg-client-card__summary">
                    {publishedClient.summary}
                  </p>
                  <p className="pg-client-card__summary">
                    {publishedClient.mandate}
                  </p>
                </div>

                <dl className="pg-client-card__facts">
                  <div>
                    <dt>Partnership</dt>
                    <dd>Nearly 10 years</dd>
                  </div>
                  <div>
                    <dt>Current financial year</dt>
                    <dd>Fresh project mandate</dd>
                  </div>
                </dl>
              </article>

              <article className="pg-client-practice">
                <span className="pg-tag">PARTNERSHIP APPROACH</span>
                <h3 className="pg-client-practice__title">
                  How We Work With Our Clients
                </h3>
                <p>
                  Our client relationships are built on trust, performance, and
                  continuity. We stay closely aligned with leadership goals
                  while remaining deeply grounded in field realities.
                </p>
                <p>
                  With every engagement, our focus is to move from idea to
                  value — designing practical Go-To-Market approaches and
                  ensuring on-ground execution delivers measurable results.
                </p>
                <ul className="pg-client-practice__list">
                  <li>Long-term partnerships, not one-time projects.</li>
                  <li>Clear metrics and visibility on field outcomes.</li>
                  <li>
                    Seamless coordination between client teams and our field
                    force.
                  </li>
                </ul>
                <div className="pg-client-practice__footer">
                  <p>
                    If you’d like to explore how we can partner with your
                    organisation, we’d be happy to connect.
                  </p>
                  <Link
                    className="ph-btn ph-red pg-client-practice__cta"
                    to="/contact"
                  >
                    Talk to Us <span aria-hidden="true">→</span>
                  </Link>
                </div>
              </article>
            </div>

            <p className="pg-client-portfolio__note">{portfolioNote}</p>
          </Reveal>
        </div>
      </section>

      <section className="pg-section pg-section--cream">
        <div className="pg-shell pg-client-categories">
          <Reveal>
            <SectionHeading
              eyebrow="CLIENT FOCUS"
              title={
                <>
                  Agri-input and <em>allied industries.</em>
                </>
              }
            />
          </Reveal>
          <Reveal className="pg-client-categories__body" delay={80}>
            <p>{company.focus}</p>
            <p>
              I2V’s published client work spans the agri-input ecosystem, with
              Go-To-Market, execution, and digital transformation outcomes in
              the agri domain.
            </p>
            <ul className="pg-chip-list pg-chip-list--static">
              {clientFocusAreas.map((area) => (
                <li key={area}>{area}</li>
              ))}
            </ul>
          </Reveal>
        </div>
      </section>

      <section className="pg-section pg-section--light" id="client-insights">
        <div className="pg-shell">
          <Reveal>
            <SectionHeading
              eyebrow="CLIENT INSIGHTS"
              title={
                <>
                  Practical perspectives from the <em>field.</em>
                </>
              }
              description="I2V perspectives on market choices, last-mile execution and digital transformation."
            />
            <div className="pg-grid pg-grid--3">
              {clientInsights.map((insight) => (
                <article key={insight.title} className="pg-card pg-insight-card">
                  <span className="pg-tag">{insight.tag}</span>
                  <h3 className="pg-card__title">{insight.title}</h3>
                  <p className="pg-card__text">{insight.description}</p>
                  <Link to="/contact" className="pg-link pg-card__footer">
                    Discuss this insight <span aria-hidden="true">→</span>
                  </Link>
                </article>
              ))}
            </div>
          </Reveal>
        </div>
      </section>

      <section className="pg-section pg-section--dark pg-client-highlights">
        <div className="pg-shell">
          <Reveal>
            <SectionHeading
              eyebrow="ENGAGEMENT HIGHLIGHTS"
              title={
                <>
                  A partnership measured across <em>seasons.</em>
                </>
              }
              light
              description="Published highlights from I2V’s relationship with Bayer CropScience across field execution, farmer engagement, and Go-To-Market initiatives."
            />
            <ul
              className="pg-highlight-list pg-highlight-list--verified"
              aria-label={`${publishedClient.name} engagement highlights`}
            >
              {engagementHighlights.map((highlight, index) => (
                <li key={highlight}>
                  <span>{String(index + 1).padStart(2, '0')}</span>
                  <strong>{highlight}</strong>
                </li>
              ))}
            </ul>
          </Reveal>

          <Reveal className="pg-footprint" delay={80}>
            <p className="pg-eyebrow">COMPANY-WIDE FOOTPRINT</p>
            <div className="pg-footprint__grid">
              {footprint.map(([value, label]) => (
                <div key={label}>
                  <strong>{value}</strong>
                  <span>{label}</span>
                </div>
              ))}
            </div>
            <p className="pg-footprint__note">
              Company-wide execution figures. These are not presented as
              client-specific performance results.
            </p>
          </Reveal>
        </div>
      </section>

      <section className="pg-cta">
        <div className="pg-shell pg-cta__inner">
          <p className="pg-eyebrow">BUILD THE NEXT SUCCESS STORY</p>
          <h2>
            Let&apos;s turn your next challenge into{' '}
            <em>measurable progress.</em>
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

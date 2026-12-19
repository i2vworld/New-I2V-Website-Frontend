import { Link } from 'react-router-dom'
import { SectionHeading } from '../../components/public/SectionHeading'
import { Reveal } from '../../components/public/Reveal'
import { clientInsights, company } from '../../content/company'
import { useReferenceMetadata } from '../../lib/useReferenceMetadata'

const evidenceSlots = ['01', '02', '03']

const highlightAreas = [
  'Go-to-market programmes',
  'Managed field services',
  'Capability building',
  'Farmer engagement',
  'Drone-enabled operations',
]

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
      'Explore i2v client relationships, client insights and the execution footprint behind our strategy-to-execution work.',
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
              {company.positioning} We work as an extension of client teams,
              connecting strategy with the people, process and field discipline
              required to deliver.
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
            <p className="pg-eyebrow">CLIENT EVIDENCE</p>
            <p>
              Client names, logos, testimonials and outcomes are published only
              after consent and internal approval.
            </p>
            <span className="pg-status">Approval pending</span>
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
              description="This showcase is ready for approved client marks. No names or logos are displayed until publication approval and consent are confirmed."
            />
            <div className="pg-logo-wall" aria-label="Client logo placeholders">
              {Array.from({ length: 6 }).map((_, index) => (
                <div key={index} className="pg-logo-slot">
                  <span>Client logo</span>
                  <small>Approved mark pending</small>
                </div>
              ))}
            </div>
          </Reveal>
        </div>
      </section>

      <section className="pg-section pg-section--cream">
        <div className="pg-shell pg-client-categories">
          <Reveal>
            <SectionHeading
              eyebrow="CLIENT CATEGORIES"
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
              Additional client categories will be listed only when verified
              information is available for publication.
            </p>
            <ul className="pg-chip-list pg-chip-list--static">
              <li>Agri-input</li>
              <li>Allied industries</li>
              <li>Field-led distribution</li>
              <li>Farmer-facing programmes</li>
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
              description="Approved i2v perspectives on market choices, last-mile execution and digital transformation."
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

      <section className="pg-section pg-section--cream">
        <div className="pg-shell">
          <Reveal>
            <SectionHeading
              eyebrow="CASE STUDIES"
              title={
                <>
                  The evidence library is{' '}
                  <em>ready for approved stories.</em>
                </>
              }
              description="Client stories, challenges, solutions and outcomes will be published here only after client consent and internal approval."
            />
            <div className="pg-grid pg-grid--3">
              {evidenceSlots.map((slot) => (
                <article key={slot} className="pg-card pg-case-card">
                  <span className="pg-tag">CASE {slot}</span>
                  <h3 className="pg-card__title">Client story awaiting approval</h3>
                  <dl className="pg-case-list">
                    <div>
                      <dt>Challenge</dt>
                      <dd>Approved content required</dd>
                    </div>
                    <div>
                      <dt>Approach</dt>
                      <dd>Approved content required</dd>
                    </div>
                    <div>
                      <dt>Outcome</dt>
                      <dd>Verified result required</dd>
                    </div>
                  </dl>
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
              eyebrow="PROJECT HIGHLIGHTS"
              title={
                <>
                  Execution domains, <em>ready for verified evidence.</em>
                </>
              }
              light
              description="These are the engagement areas i2v works in. Client-specific project highlights and outcomes will be added only when approved."
            />
            <ul className="pg-highlight-list">
              {highlightAreas.map((area, index) => (
                <li key={area}>
                  <span>{String(index + 1).padStart(2, '0')}</span>
                  <strong>{area}</strong>
                  <em>Evidence pending</em>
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

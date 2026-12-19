import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  ArrowRight,
  Briefcase,
  CheckCircle2,
  Clock,
  FileText,
  Laptop,
  Layers,
  Leaf,
  MapPin,
  Search,
  SlidersHorizontal,
  Target,
  TrendingUp,
  Users,
  X,
} from 'lucide-react'
import { SectionHeading } from '../../components/public/SectionHeading'
import { Reveal } from '../../components/public/Reveal'
import { GalleryGrid } from '../../components/public/GalleryGrid'
import {
  careerAreas,
  careerChecklist,
  careerLifePillars,
  careerReasons,
  careersApplicationNote,
  careersEmptyState,
  careersFilteredEmpty,
  careersFiltersNote,
  careersHero,
  careersReasonsNote,
  careerSteps,
} from '../../content/careers'
import { hasActiveFilters } from '../../lib/filters'
import { filterJobs, uniqueOptions } from '../../lib/jobs'
import {
  getPublicVacancies,
  subscribeVacancyChanges,
} from '../../services/vacancyService'
import { formatVacancyDate } from '../../lib/vacancyUtils'
import { useReferenceMetadata } from '../../lib/useReferenceMetadata'
import {
  careersHeroImage,
  careersLifeImages,
} from '../../content/companyMedia'
import '../../styles/careers.css'

const emptyFilters = {
  search: '',
  department: '',
  location: '',
  jobType: '',
}

const reasonIcons = [Target, Leaf, Layers, Laptop, Users, TrendingUp]

function displayValue(value) {
  if (Array.isArray(value)) {
    return value.filter(Boolean).join(' · ')
  }

  return value ?? ''
}

export default function CareersPage() {
  useReferenceMetadata({
    title: 'Careers at i2v Consultancy | Build your future',
    description:
      'Explore careers at i2v Consultancy. Search published opportunities and review role details across consulting, capability and field execution.',
  })

  const [filters, setFilters] = useState(emptyFilters)
  const [jobs, setJobs] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let active = true

    const load = () => {
      getPublicVacancies()
        .then((data) => {
          if (active) setJobs(data)
        })
        .catch(() => {
          if (active) setJobs([])
        })
        .finally(() => {
          if (active) setLoading(false)
        })
    }

    load()
    // Refresh when HR publishes, closes or archives a vacancy in this tab or
    // another tab of the same browser.
    const unsubscribe = subscribeVacancyChanges(load)

    return () => {
      active = false
      unsubscribe()
    }
  }, [])

  const options = useMemo(
    () => ({
      departments: uniqueOptions(jobs, 'department'),
      locations: uniqueOptions(jobs, 'location'),
      jobTypes: uniqueOptions(jobs, 'employmentType'),
    }),
    [jobs],
  )

  const filteredJobs = useMemo(
    () => filterJobs(jobs, filters),
    [jobs, filters],
  )
  const hasFilters = hasActiveFilters(filters)
  const hasJobs = jobs.length > 0
  const isFilteredEmpty = hasJobs && filteredJobs.length === 0
  const resultCount = hasJobs ? filteredJobs.length : 0

  const handleChange = (event) => {
    const { name, value } = event.target
    setFilters((current) => ({ ...current, [name]: value }))
  }

  const clearFilters = () => setFilters(emptyFilters)

  const clearSearch = () =>
    setFilters((current) => ({ ...current, search: '' }))

  return (
    <div className="pg-page cr-page">
      <header className="cr-hero">
        <div
          className="cr-hero__media"
          style={{ backgroundImage: `url(${careersHeroImage})` }}
          aria-hidden="true"
        />
        <div className="cr-hero__shade" aria-hidden="true" />

        <div className="cr-shell cr-hero__inner">
          <div className="cr-hero__copy">
            <p className="cr-eyebrow">{careersHero.eyebrow}</p>
            <h1 className="cr-hero__title">
              <span>{careersHero.titleLead}</span>{' '}
              <em>{careersHero.titleAccent}</em>
            </h1>
            <p className="cr-hero__lead">{careersHero.description}</p>

            <div className="cr-hero__actions">
              <a className="ph-btn ph-red" href={careersHero.primary.href}>
                {careersHero.primary.label} <ArrowRight aria-hidden="true" />
              </a>
              <a
                className="cr-btn-ghost"
                href={careersHero.secondary.href}
              >
                {careersHero.secondary.label}
              </a>
            </div>
          </div>

          <ul className="cr-hero__facts" aria-label="i2v at a glance">
            {careersHero.facts.map(([value, label]) => (
              <li key={label}>
                <strong>{value}</strong>
                <span>{label}</span>
              </li>
            ))}
          </ul>
        </div>
      </header>

      <section
        id="open-opportunities"
        className="pg-section pg-section--light cr-opportunities"
      >
        <div className="cr-shell">
          <Reveal>
            <div className="cr-opportunities__head">
              <SectionHeading
                eyebrow="EXPLORE OPPORTUNITIES"
                title={
                  <>
                    Find your next <em>role.</em>
                  </>
                }
                description="Search published opportunities across consulting, capability and field execution. Listings are loaded from the published vacancy preview source."
              />
              <div className="cr-result-count" aria-live="polite">
                <strong>{resultCount}</strong>
                <span>{hasFilters ? 'matching roles' : 'published roles'}</span>
              </div>
            </div>
          </Reveal>

          <form
            className="cr-filters"
            role="search"
            onSubmit={(event) => event.preventDefault()}
          >
            <label className="cr-field cr-field--search">
              <span>Search by title or keyword</span>
              <span className="cr-input">
                <Search aria-hidden="true" />
                <input
                  type="search"
                  name="search"
                  value={filters.search}
                  onChange={handleChange}
                  placeholder="Job title or keyword"
                  autoComplete="off"
                />
                {filters.search ? (
                  <button
                    type="button"
                    className="cr-input__clear"
                    aria-label="Clear search"
                    onClick={clearSearch}
                  >
                    <X aria-hidden="true" />
                  </button>
                ) : null}
              </span>
            </label>

            <label className="cr-field">
              <span>Department</span>
              <select
                name="department"
                value={filters.department}
                onChange={handleChange}
              >
                <option value="">All departments</option>
                {options.departments.map((value) => (
                  <option key={value} value={value}>
                    {value}
                  </option>
                ))}
              </select>
            </label>

            <label className="cr-field">
              <span>Location</span>
              <select
                name="location"
                value={filters.location}
                onChange={handleChange}
              >
                <option value="">All locations</option>
                {options.locations.map((value) => (
                  <option key={value} value={value}>
                    {value}
                  </option>
                ))}
              </select>
            </label>

            <label className="cr-field">
              <span>Employment type</span>
              <select
                name="jobType"
                value={filters.jobType}
                onChange={handleChange}
              >
                <option value="">All types</option>
                {options.jobTypes.map((value) => (
                  <option key={value} value={value}>
                    {value}
                  </option>
                ))}
              </select>
            </label>

            <button
              type="button"
              className="cr-clear"
              onClick={clearFilters}
              disabled={!hasFilters}
            >
              <SlidersHorizontal aria-hidden="true" />
              Clear filters
            </button>
          </form>

          <p className="cr-filters__note">{careersFiltersNote}</p>

          <div className="cr-detail-note">
            <FileText aria-hidden="true" />
            <p>
              <strong>Role details and applications:</strong> published roles
              open a dedicated page with description, responsibilities,
              qualifications, experience and deadline. Eligible roles include a
              direct Apply Now action. Draft and archived roles stay private.
            </p>
          </div>

          {loading ? (
            <div className="cr-empty" role="status" aria-live="polite">
              <span className="cr-empty__art" aria-hidden="true"><Briefcase /></span>
              <div className="cr-empty__copy">
                <span className="cr-tag">LOADING</span>
                <h3>Loading published roles.</h3>
                <p>Reading the HRMS vacancy preview data source.</p>
              </div>
            </div>
          ) : hasJobs && filteredJobs.length > 0 ? (
            <div className="cr-jobs">
              {filteredJobs.map((job) => {
                const employmentType = job.employmentType || job.type
                const isClosed = job.isOpen === false
                return (
                  <article key={job.id} className="cr-job-card">
                    <div className="cr-job-card__badges">
                      {job.department ? <span>{job.department}</span> : null}
                      {employmentType ? <span>{employmentType}</span> : null}
                      {job.workMode ? <span>{job.workMode}</span> : null}
                      {isClosed ? (
                        <span className="is-deadline">Closed</span>
                      ) : job.applicationDeadline ? (
                        <span className="is-deadline">
                          Apply by {formatVacancyDate(job.applicationDeadline)}
                        </span>
                      ) : null}
                    </div>

                    <h3>{job.title}</h3>

                    <div className="cr-job-meta">
                      {job.location ? (
                        <span>
                          <MapPin aria-hidden="true" />
                          {job.location}
                        </span>
                      ) : null}
                      {job.experienceRequirements ? (
                        <span>
                          <Clock aria-hidden="true" />
                          {displayValue(job.experienceRequirements)}
                        </span>
                      ) : null}
                      {job.openings ? (
                        <span>
                          <Users aria-hidden="true" />
                          {job.openings} opening{job.openings === 1 ? '' : 's'}
                        </span>
                      ) : null}
                    </div>

                    {job.jobOverview || job.description ? (
                      <p>{job.jobOverview || job.description}</p>
                    ) : null}

                    <Link className="cr-job-card__link" to={`/careers/jobs/${job.id}`}>
                      {isClosed ? 'View closed role' : 'View role'}
                      <ArrowRight aria-hidden="true" />
                    </Link>
                  </article>
                )
              })}
            </div>
          ) : (
            <div className="cr-empty" role="status" aria-live="polite">
              <span className="cr-empty__art" aria-hidden="true">
                <Briefcase />
              </span>

              <div className="cr-empty__copy">
                <span className="cr-tag">
                  {isFilteredEmpty ? 'NO MATCHES' : 'STATUS'}
                </span>
                <h3>
                  {isFilteredEmpty
                    ? careersFilteredEmpty.title
                    : careersEmptyState.title}
                </h3>
                <p>
                  {isFilteredEmpty
                    ? careersFilteredEmpty.description
                    : careersEmptyState.description}
                </p>
                {!isFilteredEmpty ? (
                  <p className="cr-empty__note">{careersEmptyState.note}</p>
                ) : null}
              </div>

              <div className="cr-empty__actions">
                {isFilteredEmpty ? (
                  <button
                    type="button"
                    className="cr-clear cr-clear--inline"
                    onClick={clearFilters}
                  >
                    <SlidersHorizontal aria-hidden="true" />
                    Clear filters
                  </button>
                ) : (
                  <>
                    <Link
                      className="ph-btn ph-red"
                      to={careersEmptyState.primary.to}
                    >
                      {careersEmptyState.primary.label}
                    </Link>
                    <Link
                      className="cr-btn-ghost cr-btn-ghost--dark"
                      to={careersEmptyState.secondary.to}
                    >
                      {careersEmptyState.secondary.label}
                    </Link>
                  </>
                )}
              </div>
            </div>
          )}
        </div>
      </section>

      <section className="cr-role-details">
        <div className="cr-shell cr-role-details__inner">
          <Reveal>
            <p className="cr-eyebrow">ROLE DETAILS</p>
            <h2>Everything you need before you apply.</h2>
            <p>
              Every published role will open a dedicated details page with the
              full description, responsibilities, required qualifications, role
              requirements, experience and application deadline.
            </p>
            <p>{careersApplicationNote}</p>
            <a className="cr-role-details__link" href="#open-opportunities">
              View open opportunities <ArrowRight aria-hidden="true" />
            </a>
          </Reveal>

          <Reveal className="cr-role-details__list" delay={80}>
            <ul>
              <li>
                <FileText aria-hidden="true" />
                Full job description
              </li>
              <li>
                <CheckCircle2 aria-hidden="true" />
                Responsibilities, qualifications and role requirements
              </li>
              <li>
                <Clock aria-hidden="true" />
                Experience requirements and deadline
              </li>
              <li>
                <ArrowRight aria-hidden="true" />
                Direct Apply Now action
              </li>
            </ul>
          </Reveal>
        </div>
      </section>

      <section className="pg-section cr-journey" id="how-to-apply">
        <div className="cr-shell">
          <Reveal>
            <SectionHeading
              eyebrow="APPLICATION JOURNEY"
              title={
                <>
                  One connected application <em>process.</em>
                </>
              }
              description={careersApplicationNote}
            />
          </Reveal>

          <div className="cr-journey__grid">
            <Reveal className="cr-steps">
              {careerSteps.map((step) => (
                <article key={step.number} className="cr-step">
                  <span>{step.number}</span>
                  <h3>{step.title}</h3>
                  <p>{step.description}</p>
                  {step.href && step.linkLabel ? (
                    <a href={step.href} className="cr-step__link">
                      {step.linkLabel} <ArrowRight aria-hidden="true" />
                    </a>
                  ) : null}
                </article>
              ))}
            </Reveal>

            <Reveal className="cr-checklist" delay={80}>
              <p className="cr-eyebrow">WHAT YOU WILL NEED</p>
              <h3>Prepare once. Apply with confidence.</h3>

              <ul>
                {careerChecklist.map((item) => (
                  <li key={item}>
                    <CheckCircle2 aria-hidden="true" />
                    {item}
                  </li>
                ))}
              </ul>

              <p className="cr-checklist__note">
                Applications are submitted in this build as a browser preview.
                When a role is closed it stops accepting new applications, and
                production application submission will be enabled once the
                public application integration is connected.
              </p>

              <div className="cr-checklist__actions">
                <Link className="ph-btn ph-red" to="/contact">
                  Contact i2v
                </Link>
                <a
                  className="cr-btn-ghost cr-btn-ghost--dark"
                  href="#open-opportunities"
                >
                  View open roles
                </a>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      <section className="pg-section pg-section--light">
        <div className="cr-shell">
          <Reveal>
            <SectionHeading
              eyebrow="WHY WORK WITH I2V"
              title={
                <>
                  Work that stays connected to{' '}
                  <em>real execution.</em>
                </>
              }
              description="i2v is built around the discipline of turning market thinking into field delivery. These are the themes that shape the work."
            />

            <div className="cr-reason-grid">
              {careerReasons.map((reason, index) => {
                const Icon = reasonIcons[index] ?? Target
                return (
                  <article key={reason.number} className="cr-reason">
                    <span className="cr-reason__icon" aria-hidden="true">
                      <Icon />
                    </span>
                    <span className="cr-reason__number">{reason.number}</span>
                    <h3>{reason.title}</h3>
                    <p>{reason.description}</p>
                  </article>
                )
              })}
            </div>

            <div className="cr-disciplines">
              <p className="cr-eyebrow">TEAMS & DISCIPLINES</p>
              <ul>
                {careerAreas.map((area) => (
                  <li key={area}>{area}</li>
                ))}
              </ul>
            </div>

            <p className="cr-reasons-note">{careersReasonsNote}</p>
          </Reveal>
        </div>
      </section>

      <section className="pg-section pg-section--cream" id="life-at-i2v">
        <div className="cr-shell">
          <Reveal>
            <SectionHeading
              eyebrow="LIFE AT I2V"
              title={
                <>
                  Learn by doing, <em>together.</em>
                </>
              }
              description="Field operations, team collaboration and technology in action across the agricultural value chain. Select an approved photograph to open the gallery."
            />

            <div className="cr-life__pillars">
              {careerLifePillars.map((pillar) => (
                <article key={pillar.title} className="cr-life__pillar">
                  <h3>{pillar.title}</h3>
                  <p>{pillar.description}</p>
                </article>
              ))}
            </div>
          </Reveal>

          <Reveal delay={80}>
            <GalleryGrid images={careersLifeImages} />
          </Reveal>
        </div>
      </section>

      <section className="cr-final">
        <div className="cr-shell cr-final__inner">
          <p className="cr-eyebrow">YOUR NEXT STEP</p>
          <h2>
            YOUR NEXT OPPORTUNITY STARTS <em>HERE.</em>
          </h2>
          <p>
            Explore opportunities to grow, contribute and create meaningful
            impact with i2v.
          </p>
          <div className="cr-final__actions">
            <a className="ph-btn ph-red" href="#open-opportunities">
              EXPLORE OPEN POSITIONS
            </a>
            <Link className="cr-btn-ghost" to="/contact">
              Contact i2v
            </Link>
          </div>
        </div>
      </section>
    </div>
  )
}

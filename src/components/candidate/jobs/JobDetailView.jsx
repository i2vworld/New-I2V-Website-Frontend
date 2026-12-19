import { Link } from 'react-router-dom'
import { CandidatePageHeader } from '../CandidatePageHeader'
import { Button, Card } from '../../ui'
import {
  formatSalary,
  formatVacancyDate,
} from '../../../lib/vacancyUtils'
import '../../../styles/vacancies.css'

function toList(value) {
  if (Array.isArray(value)) {
    return value.filter(Boolean)
  }

  return value ? [value] : []
}

function MetaGrid({ items }) {
  const visible = items.filter((item) => item.value)
  if (!visible.length) return null
  return (
    <Card className="candidate-job-detail__meta-card" padded>
      <dl className="candidate-job-detail__meta">
        {visible.map((item) => (
          <div key={item.label}>
            <dt>{item.label}</dt>
            <dd>{item.value}</dd>
          </div>
        ))}
      </dl>
    </Card>
  )
}

function DetailSection({ title, id, children }) {
  return (
    <section
      className="candidate-job-detail__section"
      aria-labelledby={id}
    >
      <h2 id={id}>{title}</h2>
      {children}
    </section>
  )
}

function BulletList({ items }) {
  if (!items.length) return null
  return (
    <ul className="candidate-job-detail__list">
      {items.map((item) => (
        <li key={item}>{item}</li>
      ))}
    </ul>
  )
}

function SkillList({ items }) {
  if (!items.length) return null
  return (
    <ul className="candidate-job-detail__skills" aria-label="Skills">
      {items.map((item) => (
        <li key={item}>{item}</li>
      ))}
    </ul>
  )
}

export function JobDetailView({
  job,
  applyHref,
  applyNotice,
  onApply,
  preview = false,
  closed = false,
  backLink = null,
}) {
  const employmentType = job.employmentType || job.type
  const responsibilities = toList(job.responsibilities)
  const dayToDay = toList(job.dayToDayResponsibilities)
  const requiredSkills = toList(job.requiredSkills)
  const preferredSkills = toList(job.preferredSkills)
  const certifications = toList(job.certifications)
  const benefits = toList(job.benefits)
  const allowances = toList(job.allowances)

  const meta = [
    { label: 'Employment type', value: employmentType },
    { label: 'Work mode', value: job.workMode },
    { label: 'Location', value: job.location },
    { label: 'Department', value: job.department },
    {
      label: 'Openings',
      value: job.openings ? String(job.openings) : '',
    },
    {
      label: 'Application deadline',
      value: job.applicationDeadline
        ? formatVacancyDate(job.applicationDeadline)
        : '',
    },
  ]

  const salary = formatSalary(job)
  const canApply = !preview && !closed && Boolean(applyHref || onApply)

  return (
    <div className="candidate-page vacancy-public-page">
      <CandidatePageHeader
        eyebrow={preview ? 'Vacancy preview' : 'Opportunity'}
        title={job.title}
        description={
          preview
            ? 'This is how the vacancy will appear on the public Careers page.'
            : undefined
        }
        status={preview ? 'Preview only' : closed ? 'Closed' : 'Published'}
        actions={backLink}
      />

      <div className="u-container candidate-page__body">
        <MetaGrid items={meta} />

        <div className="candidate-job-detail__layout">
          <div className="candidate-job-detail__main">
        {job.jobOverview || job.description ? (
          <DetailSection title="Job overview" id="job-overview-title">
            <p>{job.jobOverview || job.description}</p>
          </DetailSection>
        ) : null}

        {job.aboutRole ? (
          <DetailSection title="About the role" id="job-about-title">
            <p>{job.aboutRole}</p>
          </DetailSection>
        ) : null}

        {responsibilities.length ? (
          <DetailSection
            title="Key responsibilities"
            id="job-responsibilities-title"
          >
            <BulletList items={responsibilities} />
          </DetailSection>
        ) : null}

        {dayToDay.length ? (
          <DetailSection
            title="Day-to-day responsibilities"
            id="job-day-to-day-title"
          >
            <BulletList items={dayToDay} />
          </DetailSection>
        ) : null}

        {job.requiredQualification || job.minEducation ? (
          <DetailSection
            title="Qualifications"
            id="job-qualifications-title"
          >
            <ul className="candidate-job-detail__list">
              {job.minEducation ? <li>{job.minEducation}</li> : null}
              {job.requiredQualification ? (
                <li>{job.requiredQualification}</li>
              ) : null}
            </ul>
          </DetailSection>
        ) : null}

        {job.minExperience || job.maxExperience ? (
          <DetailSection
            title="Experience"
            id="job-experience-title"
          >
            <p>
              {job.minExperience || 'Any experience'}
              {job.maxExperience ? ` to ${job.maxExperience}` : ''}
            </p>
          </DetailSection>
        ) : null}

        {requiredSkills.length ? (
          <DetailSection
            title="Required skills"
            id="job-required-skills-title"
          >
            <SkillList items={requiredSkills} />
          </DetailSection>
        ) : null}

        {preferredSkills.length ? (
          <DetailSection
            title="Preferred skills"
            id="job-preferred-skills-title"
          >
            <SkillList items={preferredSkills} />
          </DetailSection>
        ) : null}

        {certifications.length ? (
          <DetailSection
            title="Certifications"
            id="job-certifications-title"
          >
            <BulletList items={certifications} />
          </DetailSection>
        ) : null}

        {job.additionalRequirements ? (
          <DetailSection
            title="Additional requirements"
            id="job-additional-title"
          >
            <p>{job.additionalRequirements}</p>
          </DetailSection>
        ) : null}

        <DetailSection title="Compensation and benefits" id="job-compensation-title">
          <p className="candidate-job-detail__salary">{salary}</p>
          {benefits.length ? (
            <>
              <h3>Benefits</h3>
              <BulletList items={benefits} />
            </>
          ) : null}
          {allowances.length ? (
            <>
              <h3>Additional allowances</h3>
              <BulletList items={allowances} />
            </>
          ) : null}
        </DetailSection>
          </div>

          <aside className="candidate-job-detail__aside">
            <Card className="candidate-job-detail__apply" padded>
              <h2>
                {preview
                  ? 'Application preview'
                  : closed
                    ? 'Applications closed'
                    : 'Apply for this opportunity'}
              </h2>
              <p>
                {preview
                  ? 'The Apply Now action is shown here for preview only. It is not active in HRMS preview mode.'
                  : closed
                    ? 'This vacancy is no longer accepting new applications.'
                    : 'Application submission is preview-only in this build. The public form does not require an account.'}
              </p>

              {canApply && applyHref ? (
                /^(https?:|mailto:)/i.test(applyHref) ? (
                  <a className="btn btn--primary" href={applyHref}>
                    Apply Now
                  </a>
                ) : (
                  <Button as={Link} to={applyHref}>
                    Apply Now
                  </Button>
                )
              ) : (
                <Button type="button" onClick={onApply} disabled={!canApply}>
                  Apply Now
                </Button>
              )}

              {applyNotice ? (
                <p className="candidate-job-detail__apply-notice" role="status">
                  {applyNotice}
                </p>
              ) : null}
            </Card>
          </aside>
        </div>
      </div>
    </div>
  )
}

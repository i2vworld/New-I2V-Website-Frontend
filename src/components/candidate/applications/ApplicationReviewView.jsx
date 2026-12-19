import { Link } from 'react-router-dom'
import { candidateApplicationsContent } from '../../../content/candidateApplications'
import { Button, Card } from '../../ui'
import { formatVacancyDate } from '../../../lib/vacancyUtils'
import { ApplicationDocuments } from './ApplicationDocuments'
import { ApplicationProfileSummary } from './ApplicationProfileSummary'
import { ApplicationSubmitPanel } from './ApplicationSubmitPanel'

const { review } = candidateApplicationsContent

export function ApplicationReviewView({
  job,
  profile,
  documentCategories,
  jobHref,
  profileHref,
  onSubmit,
  submitting = false,
  submitNotice = '',
  submitLabel,
}) {
  const jobMeta = [
    { label: 'Employment type', value: job.employmentType || job.type },
    { label: 'Work mode', value: job.workMode },
    { label: 'Location', value: job.location },
    { label: 'Department', value: job.department },
    { label: 'Application deadline', value: job.applicationDeadline ? formatVacancyDate(job.applicationDeadline) : '' },
  ].filter((item) => item.value)

  return (
    <div className="candidate-application-review">
      <section
        className="candidate-application-review__section"
        aria-labelledby="application-job-title"
      >
        <div className="candidate-application-review__section-header">
          <h2 id="application-job-title">{review.jobTitle}</h2>
          {jobHref ? (
            <Button as={Link} to={jobHref} variant="secondary" size="sm">
              {review.backToJobLabel}
            </Button>
          ) : null}
        </div>

        <Card className="candidate-application-review__job" padded>
          <h3>{job.title}</h3>

          {jobMeta.length > 0 ? (
            <dl className="candidate-application-review__job-grid">
              {jobMeta.map((item) => (
                <div key={item.label}>
                  <dt>{item.label}</dt>
                  <dd>{item.value}</dd>
                </div>
              ))}
            </dl>
          ) : (
            <p className="candidate-application-review__empty">
              {review.jobEmpty}
            </p>
          )}
        </Card>
      </section>

      <section
        className="candidate-application-review__section"
        aria-labelledby="application-candidate-title"
      >
        <div className="candidate-application-review__section-header">
          <h2 id="application-candidate-title">{review.candidateTitle}</h2>
          {profileHref ? (
            <Button as={Link} to={profileHref} variant="secondary" size="sm">
              {review.editProfileLabel}
            </Button>
          ) : null}
        </div>

        <p className="candidate-application-review__note">
          {review.candidateNote}
        </p>

        <ApplicationProfileSummary profile={profile} />
      </section>

      <ApplicationDocuments categories={documentCategories} />

      <ApplicationSubmitPanel
        cancelHref={jobHref}
        onSubmit={onSubmit}
        submitting={submitting}
        submitNotice={submitNotice}
        submitLabel={submitLabel}
      />
    </div>
  )
}

import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { ArrowLeft } from 'lucide-react'
import { Button, Card, LoadingState } from '../../components/ui'
import { CandidatePageHeader } from '../../components/candidate/CandidatePageHeader'
import { PersonalInfoForm } from '../../components/candidate/profile/PersonalInfoForm'
import { EducationForm } from '../../components/candidate/profile/EducationForm'
import { ExperienceForm } from '../../components/candidate/profile/ExperienceForm'
import { SkillsForm } from '../../components/candidate/profile/SkillsForm'
import { ApplicationReviewView } from '../../components/candidate/applications/ApplicationReviewView'
import { candidateDocumentsContent } from '../../content/candidateDocuments'
import { validateProfile } from '../../lib/candidateValidation'
import { useReferenceMetadata } from '../../lib/useReferenceMetadata'
import {
  getPublicVacancy,
  submitPublicApplication,
} from '../../services/vacancyService'
import { formatVacancyDate } from '../../lib/vacancyUtils'
import '../../styles/vacancies.css'

const STEPS = [
  'Personal information',
  'Education',
  'Experience',
  'Skills',
  'Review and submit',
]

const emptyProfile = {
  personal: {
    fullName: '',
    email: '',
    mobile: '',
    dateOfBirth: '',
    gender: '',
    address: '',
    city: '',
    state: '',
    postalCode: '',
  },
  education: {
    qualification: '',
    institution: '',
    specialization: '',
    passingYear: '',
    grade: '',
  },
  experience: {
    type: 'fresher',
    organization: '',
    designation: '',
    employmentType: '',
    startDate: '',
    endDate: '',
    responsibilities: '',
  },
  skills: {
    items: [],
    summary: '',
  },
}

export default function JobApplicationPage() {
  const { vacancyId } = useParams()
  const [vacancy, setVacancy] = useState(null)
  const [loading, setLoading] = useState(true)
  const [step, setStep] = useState(0)
  const [profile, setProfile] = useState(emptyProfile)
  const [errors, setErrors] = useState({})
  const [submitting, setSubmitting] = useState(false)
  const [submitError, setSubmitError] = useState('')
  const [success, setSuccess] = useState(null)

  useReferenceMetadata({
    title: vacancy
      ? `Apply for ${vacancy.title} | Careers at i2v Consultancy`
      : 'Apply | Careers at i2v Consultancy',
    description: vacancy
      ? `Apply for ${vacancy.title} at i2v Consultancy.`
      : 'Apply for a published role at i2v Consultancy.',
  })

  useEffect(() => {
    let active = true
    getPublicVacancy(vacancyId)
      .then((data) => {
        if (active) setVacancy(data)
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => {
      active = false
    }
  }, [vacancyId])

  const updateSection = (section) => (event) => {
    const { name, value, type, checked } = event.target
    setProfile((current) => ({
      ...current,
      [section]: {
        ...current[section],
        [name]: type === 'checkbox' ? checked : value,
      },
    }))
    setErrors((current) => ({
      ...current,
      [section]: {
        ...(current[section] || {}),
        [name]: undefined,
      },
    }))
  }

  const goNext = () => {
    const validation = validateProfile(profile)
    const stepKey =
      step === 0 ? 'personal' : step === 1 ? 'education' : step === 2 ? 'experience' : null
    if (stepKey) {
      const stepErrors = validation[stepKey] || {}
      if (Object.keys(stepErrors).length) {
        setErrors(validation)
        return
      }
    }
    setErrors(validation)
    setStep((current) => Math.min(STEPS.length - 1, current + 1))
  }

  const goBack = () => {
    setSubmitError('')
    setStep((current) => Math.max(0, current - 1))
  }

  const submit = async () => {
    const validation = validateProfile(profile)
    if (Object.keys(validation).length) {
      setErrors(validation)
      setSubmitError('Complete the required application fields before submitting.')
      const firstStep = validation.personal ? 0 : validation.education ? 1 : 2
      setStep(firstStep)
      return
    }
    setSubmitting(true)
    setSubmitError('')
    try {
      const result = await submitPublicApplication({
        vacancyId: vacancy.id,
        profile,
      })
      setSuccess(result)
    } catch (error) {
      setSubmitError(error?.message || 'The application could not be submitted.')
    } finally {
      setSubmitting(false)
    }
  }

  if (loading) {
    return (
      <div className="candidate-page">
        <div className="u-container candidate-page__body">
          <LoadingState message="Loading application form…" />
        </div>
      </div>
    )
  }

  if (!vacancy || !vacancy.isOpen) {
    return (
      <div className="candidate-page">
        <div className="u-container candidate-page__body">
          <Card className="candidate-job-detail__apply" padded>
            <h1>{vacancy ? 'Applications closed' : 'Vacancy unavailable'}</h1>
            <p>
              {vacancy
                ? 'This vacancy is no longer accepting new applications.'
                : 'This vacancy is not published or is no longer available.'}
            </p>
            <Link className="vacancy-public-back" to="/careers">
              <ArrowLeft aria-hidden="true" /> Back to Careers
            </Link>
          </Card>
        </div>
      </div>
    )
  }

  if (vacancy.applicationMethod !== 'Careers page') {
    const href =
      vacancy.applicationMethod === 'Email'
        ? `mailto:${vacancy.recruitmentContact}?subject=${encodeURIComponent(`Application for ${vacancy.title}`)}`
        : vacancy.applicationUrl
    return (
      <div className="candidate-page">
        <div className="u-container candidate-page__body">
          <Card className="candidate-job-detail__apply" padded>
            <h1>Application method</h1>
            <p>
              {vacancy.applicationMethod === 'Email'
                ? `Email your application to ${vacancy.recruitmentContact}.`
                : 'Use the external application link provided by i2v.'}
            </p>
            {href ? (
              <a className="btn btn--primary" href={href}>
                Continue application
              </a>
            ) : null}
            <Link className="vacancy-public-back" to={`/careers/jobs/${vacancy.id}`}>
              <ArrowLeft aria-hidden="true" /> Back to job
            </Link>
          </Card>
        </div>
      </div>
    )
  }

  if (success) {
    return (
      <div className="candidate-page">
        <div className="u-container candidate-page__body">
          <Card className="candidate-job-detail__apply" padded>
            <p className="eyebrow">Application submitted</p>
            <h1>Thank you, {profile.personal.fullName}.</h1>
            <p>
              Your application for <strong>{vacancy.title}</strong> was captured
              in this preview with reference <strong>{success.application.id}</strong>.
              The production application API is not connected.
            </p>
            <dl className="candidate-application-review__job-grid">
              <div>
                <dt>Vacancy</dt>
                <dd>{vacancy.title}</dd>
              </div>
              <div>
                <dt>Vacancy ID</dt>
                <dd>{vacancy.id}</dd>
              </div>
              <div>
                <dt>Deadline</dt>
                <dd>{formatVacancyDate(vacancy.applicationDeadline)}</dd>
              </div>
            </dl>
            <div className="vacancy-application-actions">
              <Button as={Link} to="/careers">
                Back to Careers
              </Button>
              <Button as={Link} to={`/careers/jobs/${vacancy.id}`} variant="secondary">
                View job
              </Button>
            </div>
          </Card>
        </div>
      </div>
    )
  }

  return (
    <div className="candidate-page vacancy-application-page">
      <CandidatePageHeader
        eyebrow="Careers application"
        title={`Apply for ${vacancy.title}`}
        description={`${vacancy.department} · ${vacancy.location || 'Location not set'} · ${formatVacancyDate(vacancy.applicationDeadline)}`}
        status="Preview application"
        actions={
          <Button as={Link} to={`/careers/jobs/${vacancy.id}`} variant="secondary" size="sm">
            <ArrowLeft size={15} aria-hidden="true" />
            Back to job
          </Button>
        }
        notice="This application is stored in preview memory only. Document upload and the production application API are not connected."
      />

      <div className="u-container">
        <ol className="vacancy-application-steps" aria-label="Application steps">
          {STEPS.map((label, index) => (
            <li
              key={label}
              className={
                index === step ? 'is-active' : index < step ? 'is-complete' : ''
              }
            >
              {index + 1}. {label}
            </li>
          ))}
        </ol>

        <Card className="vacancy-application-card" padded>
          {step === 0 ? (
            <PersonalInfoForm
              values={profile.personal}
              errors={errors.personal || {}}
              onChange={updateSection('personal')}
            />
          ) : null}

          {step === 1 ? (
            <EducationForm
              values={profile.education}
              errors={errors.education || {}}
              onChange={updateSection('education')}
            />
          ) : null}

          {step === 2 ? (
            <ExperienceForm
              values={profile.experience}
              errors={errors.experience || {}}
              onChange={updateSection('experience')}
            />
          ) : null}

          {step === 3 ? (
            <SkillsForm
              values={profile.skills}
              onAddSkill={(skill) =>
                setProfile((current) => ({
                  ...current,
                  skills: {
                    ...current.skills,
                    items: [...current.skills.items, skill],
                  },
                }))
              }
              onRemoveSkill={(index) =>
                setProfile((current) => ({
                  ...current,
                  skills: {
                    ...current.skills,
                    items: current.skills.items.filter(
                      (_, itemIndex) => itemIndex !== index,
                    ),
                  },
                }))
              }
              onSummaryChange={(event) =>
                setProfile((current) => ({
                  ...current,
                  skills: {
                    ...current.skills,
                    summary: event.target.value,
                  },
                }))
              }
            />
          ) : null}

          {step === 4 ? (
            <ApplicationReviewView
              job={vacancy}
              profile={profile}
              documentCategories={candidateDocumentsContent.categories}
              jobHref={`/careers/jobs/${vacancy.id}`}
              onSubmit={submit}
              submitting={submitting}
              submitNotice={submitError}
              submitLabel="Submit preview application"
            />
          ) : null}
        </Card>

        {step < 4 ? (
          <div className="vacancy-application-actions">
            <Button
              type="button"
              variant="secondary"
              onClick={goBack}
              disabled={step === 0}
            >
              Previous
            </Button>
            <Button type="button" onClick={goNext}>
              Continue
            </Button>
          </div>
        ) : (
          <div className="vacancy-application-actions">
            <Button type="button" variant="secondary" onClick={goBack} disabled={submitting}>
              Previous
            </Button>
          </div>
        )}

        {step < 4 ? (
          <p className="vacancy-application-note">
            Resume upload is not connected in this preview. Your application
            will be associated with vacancy ID {vacancy.id}.
          </p>
        ) : null}
      </div>
    </div>
  )
}

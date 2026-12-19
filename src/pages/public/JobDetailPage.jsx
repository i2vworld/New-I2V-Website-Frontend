import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { ArrowLeft } from 'lucide-react'
import { LoadingState, Card } from '../../components/ui'
import { JobDetailView } from '../../components/candidate/jobs/JobDetailView'
import { getPublicVacancy, subscribeVacancyChanges } from '../../services/vacancyService'
import { useReferenceMetadata } from '../../lib/useReferenceMetadata'
import '../../styles/vacancies.css'

export default function JobDetailPage() {
  const { vacancyId } = useParams()
  const [vacancy, setVacancy] = useState(null)
  const [loading, setLoading] = useState(true)

  useReferenceMetadata({
    title: vacancy
      ? `${vacancy.title} | Careers at i2v Consultancy`
      : 'Careers at i2v Consultancy',
    description: vacancy
      ? `${vacancy.title} in ${vacancy.department}. ${vacancy.jobOverview || ''}`.slice(0, 180)
      : 'Explore published opportunities at i2v Consultancy.',
  })

  useEffect(() => {
    let active = true

    const load = () => {
      getPublicVacancy(vacancyId)
        .then((data) => {
          if (active) setVacancy(data)
        })
        .catch(() => {
          if (active) setVacancy(null)
        })
        .finally(() => {
          if (active) setLoading(false)
        })
    }

    setLoading(true)
    load()
    const unsubscribe = subscribeVacancyChanges(load)

    return () => {
      active = false
      unsubscribe()
    }
  }, [vacancyId])

  if (loading) {
    return (
      <div className="candidate-page">
        <div className="u-container candidate-page__body">
          <LoadingState message="Loading job details…" />
        </div>
      </div>
    )
  }

  if (!vacancy) {
    return (
      <div className="candidate-page">
        <div className="u-container candidate-page__body">
          <Card className="candidate-job-detail__apply" padded>
            <h1>Vacancy unavailable</h1>
            <p>
              This vacancy is not published, has been archived, or belongs to a
              preview that is no longer active.
            </p>
            <Link className="vacancy-public-back" to="/careers">
              <ArrowLeft aria-hidden="true" /> Back to Careers
            </Link>
          </Card>
        </div>
      </div>
    )
  }

  const applyHref = !vacancy.isOpen
    ? undefined
    : vacancy.applicationMethod === 'Email'
      ? vacancy.recruitmentContact
        ? `mailto:${vacancy.recruitmentContact}?subject=${encodeURIComponent(`Application for ${vacancy.title}`)}`
        : undefined
      : vacancy.applicationMethod === 'External link'
        ? vacancy.applicationUrl || undefined
        : `/careers/jobs/${vacancy.id}/apply`

  const backLink = (
    <Link className="vacancy-public-back candidate-page-header__back" to="/careers">
      <ArrowLeft aria-hidden="true" /> Back to Careers
    </Link>
  )

  return (
    <JobDetailView
      job={vacancy}
      applyHref={applyHref}
      closed={!vacancy.isOpen}
      backLink={backLink}
      applyNotice={
        !vacancy.isOpen
          ? 'Applications are closed for this vacancy.'
          : vacancy.applicationMethod === 'Email'
            ? 'Applications are accepted by email using the recruitment contact.'
            : vacancy.applicationMethod === 'External link'
              ? 'Applications are accepted through the external application link.'
              : undefined
      }
    />
  )
}

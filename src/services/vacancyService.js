import { publicVacancies } from '../content/publicVacancies'
import {
  isVacancyExpired,
  isVacancyOpen,
  normalizeVacancy,
  todayIso,
} from '../lib/vacancyUtils'

/**
 * Public website vacancy and preview-application boundary.
 *
 * No production vacancy/application backend is connected. Public Careers
 * pages read the publicly visible published/closed sample roles in
 * publicVacancies.js. Internal vacancy administration, draft/archived data,
 * HRMS preview storage and applicant management are intentionally excluded.
 *
 * Candidate applications stay in module memory only for the current page
 * session and are never persisted or sent to a server.
 */

const subscribers = new Set()
const delay = (ms = 180) => new Promise((resolve) => setTimeout(resolve, ms))

let vacancies = publicVacancies.map((item) =>
  normalizeVacancy(structuredClone(item)),
)
let applications = []
let nextApplicationId = 2001

function emitChange(source = 'local') {
  subscribers.forEach((listener) => {
    try {
      listener(source)
    } catch {
      // A failing subscriber must not break the public page.
    }
  })
}

function applicantCount(vacancyId) {
  return applications.filter(
    (application) => String(application.vacancyId) === String(vacancyId),
  ).length
}

function decorateVacancy(vacancy) {
  const expired = isVacancyExpired(vacancy)
  const displayStatus =
    vacancy.status === 'Published' && expired ? 'Closed' : vacancy.status
  return {
    ...vacancy,
    applicants: applicantCount(vacancy.id),
    applicantCount: applicantCount(vacancy.id),
    isOpen: isVacancyOpen(vacancy),
    displayStatus,
  }
}

export async function getPublicVacancies() {
  await delay()
  return vacancies
    .filter(
      (vacancy) =>
        vacancy.publicVisible &&
        (vacancy.status === 'Published' || vacancy.status === 'Closed'),
    )
    .sort((left, right) =>
      String(right.publishedAt || '').localeCompare(
        String(left.publishedAt || ''),
      ),
    )
    .map(decorateVacancy)
}

export async function getPublicVacancy(id) {
  await delay(100)
  const vacancy = vacancies.find((item) => String(item.id) === String(id))
  if (
    !vacancy ||
    !vacancy.publicVisible ||
    (vacancy.status !== 'Published' && vacancy.status !== 'Closed')
  ) {
    return null
  }
  return decorateVacancy(structuredClone(vacancy))
}

export async function submitPublicApplication({ vacancyId, profile }) {
  await delay(500)
  const vacancy = vacancies.find((item) => String(item.id) === String(vacancyId))
  if (!vacancy) throw new Error('Vacancy not found.')
  if (!isVacancyOpen(vacancy)) {
    throw new Error('This vacancy is not accepting applications.')
  }
  const personal = profile?.personal || {}
  const experience = profile?.experience || {}
  const id = `APP-${nextApplicationId++}`
  const application = {
    id,
    candidateId: `preview-cand-${id.toLowerCase()}`,
    vacancyId: vacancy.id,
    jobTitle: vacancy.title,
    department: vacancy.department,
    location: vacancy.location,
    candidate: personal.fullName || 'Candidate',
    email: personal.email || '',
    mobile: personal.mobile || '',
    experience:
      experience.type === 'experienced'
        ? [experience.designation, experience.organization]
            .filter(Boolean)
            .join(' · ') || 'Experienced'
        : 'Fresher',
    source: 'Careers page',
    stage: 'Screening',
    status: 'New',
    appliedAt: todayIso(),
    profile: structuredClone(profile),
  }
  applications = [application, ...applications]
  emitChange('applications')
  return {
    application: structuredClone(application),
    vacancy: decorateVacancy(structuredClone(vacancy)),
  }
}

export function subscribeVacancyChanges(listener) {
  if (typeof listener !== 'function') return () => {}
  subscribers.add(listener)
  return () => subscribers.delete(listener)
}

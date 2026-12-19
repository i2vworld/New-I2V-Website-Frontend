export const VACANCY_STATUSES = ['Draft', 'Published', 'Closed', 'Archived']

export const EMPLOYMENT_TYPES = [
  'Full-time',
  'Part-time',
  'Internship',
  'Contract',
  'Temporary',
]

export const WORK_MODES = ['On-site', 'Remote', 'Hybrid']

export const SALARY_DISCLOSURES = [
  { value: 'range', label: 'Show salary range' },
  { value: 'policy', label: 'As per company policy' },
  { value: 'not_disclosed', label: 'Not disclosed' },
]

export const CURRENCIES = [
  { value: 'INR', label: 'INR — Indian Rupee' },
  { value: 'USD', label: 'USD — US Dollar' },
  { value: 'EUR', label: 'EUR — Euro' },
]

export const APPLICATION_METHODS = [
  'Careers page',
  'Email',
  'External link',
]

export const emptyVacancy = {
  title: '',
  department: '',
  location: '',
  employmentType: 'Full-time',
  workMode: 'On-site',
  openings: 1,
  category: '',
  jobOverview: '',
  aboutRole: '',
  responsibilities: [],
  dayToDayResponsibilities: [],
  minEducation: '',
  requiredQualification: '',
  minExperience: '',
  maxExperience: '',
  requiredSkills: [],
  preferredSkills: [],
  certifications: [],
  additionalRequirements: '',
  salaryDisclosure: 'not_disclosed',
  minSalary: '',
  maxSalary: '',
  currency: 'INR',
  benefits: [],
  allowances: [],
  applicationDeadline: '',
  recruitmentContact: '',
  applicationMethod: 'Careers page',
  applicationUrl: '',
  status: 'Draft',
  publicVisible: false,
  publishedAt: '',
}

export function todayIso() {
  return new Date().toISOString().slice(0, 10)
}

export function formatVacancyDate(value) {
  if (!value) return '—'
  const date = new Date(`${value}T00:00:00`)
  if (Number.isNaN(date.getTime())) return String(value)
  return new Intl.DateTimeFormat('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  }).format(date)
}

export function formatSalary(vacancy) {
  if (!vacancy) return 'Not disclosed'
  if (vacancy.salaryDisclosure === 'policy') {
    return 'As per company policy'
  }
  if (vacancy.salaryDisclosure === 'range') {
    const min = Number(vacancy.minSalary)
    const max = Number(vacancy.maxSalary)
    if (!min && !max) return 'Not disclosed'
    const currency = vacancy.currency || 'INR'
    const symbol = currency === 'INR' ? '₹' : currency === 'USD' ? '$' : '€'
    const format = (value) =>
      Number(value).toLocaleString('en-IN', { maximumFractionDigits: 0 })
    if (min && max) return `${symbol}${format(min)} – ${symbol}${format(max)}`
    return `${symbol}${format(min || max)}`
  }
  return 'Not disclosed'
}

export function isVacancyExpired(vacancy) {
  if (!vacancy?.applicationDeadline) return false
  return String(vacancy.applicationDeadline) < todayIso()
}

export function isVacancyOpen(vacancy) {
  return (
    vacancy?.status === 'Published' &&
    vacancy?.publicVisible !== false &&
    !isVacancyExpired(vacancy)
  )
}

function experienceNumber(value) {
  const match = String(value ?? '').match(/-?\d+(\.\d+)?/)
  return match ? Number(match[0]) : null
}

export function validateVacancy(values, { forPublish = false } = {}) {
  const errors = {}
  if (!String(values.title || '').trim()) {
    errors.title = 'Job title is required.'
  }
  if (!String(values.department || '').trim()) {
    errors.department = 'Department is required.'
  }
  if (!Number.isFinite(Number(values.openings)) || Number(values.openings) < 1) {
    errors.openings = 'Number of openings must be at least 1.'
  }
  if (values.applicationDeadline) {
    if (values.applicationDeadline < todayIso()) {
      errors.applicationDeadline = 'Application deadline cannot be in the past.'
    }
  } else if (forPublish) {
    errors.applicationDeadline = 'Application deadline is required before publishing.'
  }

  if (values.minExperience) {
    const min = experienceNumber(values.minExperience)
    if (min === null || min < 0) {
      errors.minExperience = 'Enter experience as a number of years, e.g. 2 years.'
    }
  }
  if (values.maxExperience) {
    const max = experienceNumber(values.maxExperience)
    if (max === null || max < 0) {
      errors.maxExperience = 'Enter experience as a number of years, e.g. 6 years.'
    }
  }
  const minExperience = experienceNumber(values.minExperience)
  const maxExperience = experienceNumber(values.maxExperience)
  if (
    !errors.minExperience &&
    !errors.maxExperience &&
    minExperience !== null &&
    maxExperience !== null &&
    minExperience > maxExperience
  ) {
    errors.maxExperience =
      'Maximum experience must be greater than or equal to the minimum.'
  }

  if (forPublish) {
    if (!String(values.jobOverview || '').trim()) {
      errors.jobOverview = 'Job overview is required before publishing.'
    }
    const responsibilities = (
      Array.isArray(values.responsibilities) ? values.responsibilities : []
    )
      .map((item) => String(item || '').trim())
      .filter(Boolean)
    if (!responsibilities.length) {
      errors.responsibilities =
        'Add at least one key responsibility before publishing.'
    }
    const requiredSkills = (
      Array.isArray(values.requiredSkills) ? values.requiredSkills : []
    )
      .map((item) => String(item || '').trim())
      .filter(Boolean)
    if (!requiredSkills.length) {
      errors.requiredSkills =
        'Add at least one required skill before publishing.'
    }
  }

  if (values.salaryDisclosure === 'range') {
    const min = Number(values.minSalary)
    const max = Number(values.maxSalary)
    if (!values.minSalary) {
      errors.minSalary = 'Minimum salary is required for a salary range.'
    } else if (!Number.isFinite(min) || min < 0) {
      errors.minSalary = 'Enter a valid minimum salary.'
    }
    if (!values.maxSalary) {
      errors.maxSalary = 'Maximum salary is required for a salary range.'
    } else if (!Number.isFinite(max) || max < 0) {
      errors.maxSalary = 'Enter a valid maximum salary.'
    }
    if (
      values.minSalary &&
      values.maxSalary &&
      Number(values.minSalary) > Number(values.maxSalary)
    ) {
      errors.maxSalary = 'Maximum salary must be greater than or equal to the minimum.'
    }
  }

  if (
    values.recruitmentContact &&
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.recruitmentContact)
  ) {
    errors.recruitmentContact = 'Enter a valid recruitment contact email.'
  }

  if (
    forPublish &&
    values.applicationMethod === 'Email' &&
    !String(values.recruitmentContact || '').trim()
  ) {
    errors.recruitmentContact = 'Recruitment contact is required for email applications.'
  }

  if (
    values.applicationUrl &&
    !/^https?:\/\/\S+$/i.test(String(values.applicationUrl).trim())
  ) {
    errors.applicationUrl = 'Enter a valid http(s) application URL.'
  }

  if (
    forPublish &&
    values.applicationMethod === 'External link' &&
    !String(values.applicationUrl || '').trim()
  ) {
    errors.applicationUrl = 'Application URL is required for external applications.'
  }

  return errors
}

export function normalizeVacancy(values) {
  const list = (value) =>
    Array.isArray(value)
      ? value.map((item) => String(item || '').trim()).filter(Boolean)
      : String(value || '')
          .split(',')
          .map((item) => item.trim())
          .filter(Boolean)

  return {
    ...emptyVacancy,
    ...values,
    title: String(values.title || '').trim(),
    department: String(values.department || '').trim(),
    location: String(values.location || '').trim(),
    category: String(values.category || '').trim(),
    jobOverview: String(values.jobOverview || '').trim(),
    aboutRole: String(values.aboutRole || '').trim(),
    responsibilities: list(values.responsibilities),
    dayToDayResponsibilities: list(values.dayToDayResponsibilities),
    minEducation: String(values.minEducation || '').trim(),
    requiredQualification: String(values.requiredQualification || '').trim(),
    minExperience: String(values.minExperience || '').trim(),
    maxExperience: String(values.maxExperience || '').trim(),
    requiredSkills: list(values.requiredSkills),
    preferredSkills: list(values.preferredSkills),
    certifications: list(values.certifications),
    additionalRequirements: String(values.additionalRequirements || '').trim(),
    benefits: list(values.benefits),
    allowances: list(values.allowances),
    recruitmentContact: String(values.recruitmentContact || '').trim(),
    applicationUrl: String(values.applicationUrl || '').trim(),
    openings: Math.max(1, Number(values.openings) || 1),
  }
}

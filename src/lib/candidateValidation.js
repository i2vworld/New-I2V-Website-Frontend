import {
  employmentTypeOptions,
  experienceTypeOptions,
  genderOptions,
} from '../content/candidateProfile'
import {
  dateError,
  dateRangeError,
  emailError,
  futureDateError,
  phoneError,
} from './validation'

const experienceTypes = new Set(
  experienceTypeOptions.map((option) => option.value),
)
const employmentTypes = new Set(
  employmentTypeOptions.map((option) => option.value),
)
const genders = new Set(genderOptions.map((option) => option.value))

/**
 * Profile validation retained for a future public, anonymous application form.
 * External candidate authentication validators have been removed.
 */
export function validateProfile(profile) {
  const errors = {}
  const {
    personal: personalValues,
    education: educationValues,
    experience: experienceValues,
  } = profile

  const personal = {}

  if (!personalValues.fullName.trim()) {
    personal.fullName = 'Full name is required.'
  }

  const email = emailError(personalValues.email)

  if (email) {
    personal.email = email
  }

  const mobile = phoneError(personalValues.mobile)

  if (mobile) {
    personal.mobile = mobile
  }

  if (personalValues.gender && !genders.has(personalValues.gender)) {
    personal.gender = 'Select a valid gender option.'
  }

  const dateOfBirth = dateError(personalValues.dateOfBirth, {
    label: 'Date of birth',
  })

  if (dateOfBirth) {
    personal.dateOfBirth = dateOfBirth
  } else {
    const future = futureDateError(personalValues.dateOfBirth)

    if (future) {
      personal.dateOfBirth = future
    }
  }

  if (Object.keys(personal).length > 0) {
    errors.personal = personal
  }

  const education = {}

  if (!educationValues.qualification.trim()) {
    education.qualification = 'Qualification is required.'
  }

  if (!educationValues.institution.trim()) {
    education.institution = 'Institution is required.'
  }

  if (!educationValues.passingYear.trim()) {
    education.passingYear = 'Passing year is required.'
  } else if (!/^\d{4}$/.test(educationValues.passingYear.trim())) {
    education.passingYear = 'Enter a four-digit passing year.'
  }

  if (Object.keys(education).length > 0) {
    errors.education = education
  }

  const experience = {}

  if (!experienceValues.type) {
    experience.type = 'Select fresher or experienced.'
  } else if (!experienceTypes.has(experienceValues.type)) {
    experience.type = 'Select a valid experience level.'
  } else if (experienceValues.type === 'experienced') {
    if (!experienceValues.organization.trim()) {
      experience.organization = 'Organization is required.'
    }

    if (!experienceValues.designation.trim()) {
      experience.designation = 'Designation is required.'
    }

    if (!experienceValues.employmentType) {
      experience.employmentType = 'Employment type is required.'
    } else if (!employmentTypes.has(experienceValues.employmentType)) {
      experience.employmentType = 'Select a valid employment type.'
    }

    const startDate = dateError(experienceValues.startDate, {
      label: 'Start date',
    })

    if (startDate) {
      experience.startDate = startDate
    }

    if (experienceValues.endDate) {
      const endDate = dateError(experienceValues.endDate, {
        label: 'End date',
        required: false,
      })

      if (endDate) {
        experience.endDate = endDate
      } else {
        const rangeError = dateRangeError(
          experienceValues.startDate,
          experienceValues.endDate,
        )

        if (rangeError) {
          experience.endDate = rangeError
        }
      }
    }
  }

  if (Object.keys(experience).length > 0) {
    errors.experience = experience
  }

  return errors
}

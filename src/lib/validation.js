export const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

const DATE_PATTERN = /^(\d{4})-(\d{2})-(\d{2})$/

export function requiredError(value, message) {
  return String(value ?? '').trim() ? '' : message
}

export function emailError(
  value,
  requiredMessage = 'Email is required.',
  invalidMessage = 'Enter a valid email address.',
) {
  const email = String(value ?? '').trim()

  if (!email) {
    return requiredMessage
  }

  if (!EMAIL_PATTERN.test(email)) {
    return invalidMessage
  }

  return ''
}

export function phoneError(
  value,
  {
    requiredMessage = 'Mobile number is required.',
    invalidMessage = 'Enter a valid mobile number (10–15 digits).',
    minDigits = 10,
    maxDigits = 15,
  } = {},
) {
  const phone = String(value ?? '').trim()

  if (!phone) {
    return requiredMessage
  }

  const digits = phone.replace(/\D/g, '')

  if (digits.length < minDigits || digits.length > maxDigits) {
    return invalidMessage
  }

  return ''
}

export function parseDate(value) {
  const text = String(value ?? '').trim()
  const match = DATE_PATTERN.exec(text)

  if (!match) {
    return null
  }

  const year = Number(match[1])
  const month = Number(match[2])
  const day = Number(match[3])
  const date = new Date(year, month - 1, day)

  if (
    date.getFullYear() !== year ||
    date.getMonth() !== month - 1 ||
    date.getDate() !== day
  ) {
    return null
  }

  return date
}

export function dateError(value, { label = 'Date', required = true } = {}) {
  const text = String(value ?? '').trim()

  if (!text) {
    return required ? `${label} is required.` : ''
  }

  if (!parseDate(text)) {
    return `Enter a valid ${label.toLowerCase()}.`
  }

  return ''
}

export function futureDateError(value, label = 'Date of birth') {
  if (!value) {
    return ''
  }

  const date = parseDate(value)

  if (!date) {
    return ''
  }

  const today = new Date()
  today.setHours(0, 0, 0, 0)

  return date > today ? `${label} cannot be in the future.` : ''
}

export function dateRangeError(
  startValue,
  endValue,
  { message = 'End date cannot be before the start date.' } = {},
) {
  const start = parseDate(startValue)
  const end = parseDate(endValue)

  return start && end && end < start ? message : ''
}

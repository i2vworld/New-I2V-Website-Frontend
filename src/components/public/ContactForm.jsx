import { useState } from 'react'
import { FormErrorSummary } from '../ui'
import { company } from '../../content/company'
import { emailError, phoneError, requiredError } from '../../lib/validation'

const initialValues = {
  fullName: '',
  email: '',
  phone: '',
  companyName: '',
  subject: '',
  message: '',
}

const fieldIds = {
  fullName: 'contact-full-name',
  email: 'contact-email',
  phone: 'contact-phone',
  companyName: 'contact-company',
  subject: 'contact-subject',
  message: 'contact-message',
}

function validate(values) {
  const errors = {}
  const email = emailError(
    values.email,
    'Please enter your email address.',
    'Please enter a valid email address.',
  )
  const phone = phoneError(values.phone, {
    requiredMessage: 'Please enter your phone number.',
    invalidMessage: 'Please enter a valid phone number.',
    minDigits: 10,
    maxDigits: 15,
  })
  const fullName = requiredError(
    values.fullName,
    'Please enter your full name.',
  )
  const subject = requiredError(values.subject, 'Please add a subject.')
  const message = requiredError(
    values.message,
    'Please tell us how we can help.',
  )

  if (fullName) {
    errors.fullName = fullName
  }

  if (email) {
    errors.email = email
  }

  if (phone) {
    errors.phone = phone
  }

  if (subject) {
    errors.subject = subject
  }

  if (message) {
    errors.message = message
  } else if (values.message.trim().length < 20) {
    errors.message = 'Please provide at least 20 characters.'
  }

  return errors
}

export function ContactForm() {
  const [values, setValues] = useState(initialValues)
  const [errors, setErrors] = useState({})
  const [submitted, setSubmitted] = useState(false)

  const handleChange = (event) => {
    const { name, value } = event.target
    setValues((current) => ({ ...current, [name]: value }))
    setErrors((current) => ({ ...current, [name]: undefined }))
    setSubmitted(false)
  }

  const handleSubmit = (event) => {
    event.preventDefault()
    const nextErrors = validate(values)
    setErrors(nextErrors)

    if (Object.keys(nextErrors).length > 0) {
      const firstInvalidField = Object.keys(nextErrors)[0]
      document.getElementById(fieldIds[firstInvalidField])?.focus()
      return
    }

    setSubmitted(true)
  }

  const enquiryBody = [
    `Name: ${values.fullName}`,
    `Email: ${values.email}`,
    `Phone: ${values.phone}`,
    `Company: ${values.companyName || 'Not provided'}`,
    `Subject: ${values.subject}`,
    '',
    values.message,
  ].join('\n')

  const emailHref = `mailto:${company.email}?subject=${encodeURIComponent(
    values.subject,
  )}&body=${encodeURIComponent(enquiryBody)}`
  const whatsappHref = `${company.whatsappUrl}?text=${encodeURIComponent(
    enquiryBody,
  )}`
  const errorItems = [
    errors.fullName && {
      fieldId: fieldIds.fullName,
      label: 'Full name',
      message: errors.fullName,
    },
    errors.email && {
      fieldId: fieldIds.email,
      label: 'Email address',
      message: errors.email,
    },
    errors.phone && {
      fieldId: fieldIds.phone,
      label: 'Phone number',
      message: errors.phone,
    },
    errors.subject && {
      fieldId: fieldIds.subject,
      label: 'Subject',
      message: errors.subject,
    },
    errors.message && {
      fieldId: fieldIds.message,
      label: 'Message',
      message: errors.message,
    },
  ].filter(Boolean)

  return (
    <div className="pg-form-wrap">
      {submitted ? (
        <div className="pg-form-success" role="status">
          <p className="pg-eyebrow">ENQUIRY READY</p>
          <h3>Your enquiry has been prepared.</h3>
          <p>
            This build does not have a contact submission API connected, so
            nothing was sent automatically. Send the verified enquiry through
            email or WhatsApp below.
          </p>
          <div className="pg-form-success__actions">
            <a className="ph-btn ph-red" href={emailHref}>
              Send via email
            </a>
            <a
              className="pg-btn-outline"
              href={whatsappHref}
              target="_blank"
              rel="noopener noreferrer"
            >
              Send on WhatsApp
            </a>
          </div>
          <button
            type="button"
            className="pg-form-reset"
            onClick={() => setSubmitted(false)}
          >
            Edit enquiry
          </button>
        </div>
      ) : (
        <form className="pg-form" onSubmit={handleSubmit} noValidate>
          <FormErrorSummary items={errorItems} />

          <div className="pg-form__row">
            <label className="pg-field" htmlFor={fieldIds.fullName}>
              <span>
                Full Name <b aria-hidden="true">*</b>
              </span>
              <input
                id={fieldIds.fullName}
                name="fullName"
                type="text"
                autoComplete="name"
                required
                value={values.fullName}
                onChange={handleChange}
                aria-invalid={Boolean(errors.fullName)}
                aria-describedby={
                  errors.fullName ? `${fieldIds.fullName}-error` : undefined
                }
              />
              {errors.fullName ? (
                <em id={`${fieldIds.fullName}-error`}>{errors.fullName}</em>
              ) : null}
            </label>

            <label className="pg-field" htmlFor={fieldIds.email}>
              <span>
                Email Address <b aria-hidden="true">*</b>
              </span>
              <input
                id={fieldIds.email}
                name="email"
                type="email"
                autoComplete="email"
                required
                value={values.email}
                onChange={handleChange}
                aria-invalid={Boolean(errors.email)}
                aria-describedby={
                  errors.email ? `${fieldIds.email}-error` : undefined
                }
              />
              {errors.email ? (
                <em id={`${fieldIds.email}-error`}>{errors.email}</em>
              ) : null}
            </label>
          </div>

          <div className="pg-form__row">
            <label className="pg-field" htmlFor={fieldIds.phone}>
              <span>
                Phone Number <b aria-hidden="true">*</b>
              </span>
              <input
                id={fieldIds.phone}
                name="phone"
                type="tel"
                autoComplete="tel"
                required
                value={values.phone}
                onChange={handleChange}
                aria-invalid={Boolean(errors.phone)}
                aria-describedby={
                  errors.phone ? `${fieldIds.phone}-error` : undefined
                }
              />
              {errors.phone ? (
                <em id={`${fieldIds.phone}-error`}>{errors.phone}</em>
              ) : null}
            </label>

            <label className="pg-field" htmlFor={fieldIds.companyName}>
              <span>Company Name</span>
              <input
                id={fieldIds.companyName}
                name="companyName"
                type="text"
                autoComplete="organization"
                value={values.companyName}
                onChange={handleChange}
              />
            </label>
          </div>

          <label className="pg-field" htmlFor={fieldIds.subject}>
            <span>
              Subject <b aria-hidden="true">*</b>
            </span>
            <input
              id={fieldIds.subject}
              name="subject"
              type="text"
              required
              value={values.subject}
              onChange={handleChange}
              aria-invalid={Boolean(errors.subject)}
              aria-describedby={
                errors.subject ? `${fieldIds.subject}-error` : undefined
              }
            />
            {errors.subject ? (
              <em id={`${fieldIds.subject}-error`}>{errors.subject}</em>
            ) : null}
          </label>

          <label className="pg-field" htmlFor={fieldIds.message}>
            <span>
              Message <b aria-hidden="true">*</b>
            </span>
            <textarea
              id={fieldIds.message}
              name="message"
              rows={6}
              required
              value={values.message}
              onChange={handleChange}
              aria-invalid={Boolean(errors.message)}
              aria-describedby={
                errors.message ? `${fieldIds.message}-error` : undefined
              }
            />
            {errors.message ? (
              <em id={`${fieldIds.message}-error`}>{errors.message}</em>
            ) : null}
          </label>

          <p className="pg-form__note">
            Required fields are marked *. This form validates locally; no
            contact API endpoint is configured in the current build.
          </p>

          <button type="submit" className="ph-btn ph-red">
            Review enquiry <span aria-hidden="true">→</span>
          </button>
        </form>
      )}
    </div>
  )
}

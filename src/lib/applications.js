function normalize(value) {
  return String(value ?? '').toLowerCase()
}

export function filterApplications(applications, filters) {
  const search = normalize(filters.search).trim()

  return applications.filter((application) => {
    if (search) {
      const haystack = [
        application.id,
        application.jobId,
        application.jobTitle,
        application.department,
        application.location,
      ]
        .map(normalize)
        .join(' ')

      if (!haystack.includes(search)) {
        return false
      }
    }

    if (filters.status && application.status !== filters.status) {
      return false
    }

    return true
  })
}

export function uniqueApplicationStatuses(applications) {
  return Array.from(
    new Set(
      applications
        .map((application) => application.status)
        .filter(
          (value) => typeof value === 'string' && value.trim().length > 0,
        ),
    ),
  ).sort((a, b) => a.localeCompare(b))
}

export function findApplicationById(applications, id) {
  return (
    applications.find(
      (application) => String(application.id) === String(id),
    ) ?? null
  )
}

/**
 * Submission stays disabled until the candidate explicitly confirms.
 * The submit handler also uses this guard so no request can be prepared
 * without confirmation.
 */
export function isApplicationSubmissionEnabled(confirmed) {
  return confirmed === true
}

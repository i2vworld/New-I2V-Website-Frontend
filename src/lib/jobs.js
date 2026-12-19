function normalize(value) {
  return String(value ?? '').toLowerCase()
}

export function filterJobs(jobs, filters) {
  const search = normalize(filters.search).trim()

  return jobs.filter((job) => {
    if (search) {
      const haystack = [
        job.title,
        job.description,
        job.jobOverview,
        job.department,
        job.location,
        job.type,
        job.employmentType,
        job.workMode,
      ]
        .map(normalize)
        .join(' ')

      if (!haystack.includes(search)) {
        return false
      }
    }

    if (
      filters.jobType &&
      (job.employmentType || job.type) !== filters.jobType
    ) {
      return false
    }

    if (filters.location && job.location !== filters.location) {
      return false
    }

    if (filters.department && job.department !== filters.department) {
      return false
    }

    return true
  })
}

export function uniqueOptions(jobs, key) {
  return Array.from(
    new Set(
      jobs
        .map((job) => job[key])
        .filter(
          (value) => typeof value === 'string' && value.trim().length > 0,
        ),
    ),
  ).sort((a, b) => a.localeCompare(b))
}

export function findJobById(jobs, id) {
  return jobs.find((job) => String(job.id) === String(id)) ?? null
}

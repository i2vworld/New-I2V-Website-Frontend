export function hasActiveFilters(filters = {}) {
  return Object.values(filters).some((value) => {
    if (typeof value === 'string') {
      return value.trim().length > 0
    }

    if (Array.isArray(value)) {
      return value.length > 0
    }

    return Boolean(value)
  })
}

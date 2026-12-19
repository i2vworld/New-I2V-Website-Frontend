export function FormErrorSummary({
  items = [],
  title = 'Please review the highlighted fields.',
  announce = true,
  className = '',
  ...rest
}) {
  const errors = items.filter((item) => item?.fieldId && item?.message)

  if (errors.length === 0) {
    return null
  }

  const liveProps = announce
    ? { role: 'alert', 'aria-live': 'assertive', 'aria-atomic': 'true' }
    : {}

  return (
    <div
      className={['form-error-summary', className].filter(Boolean).join(' ')}
      {...liveProps}
      {...rest}
    >
      <p className="form-error-summary__title">{title}</p>
      <ul className="form-error-summary__list">
        {errors.map((item, index) => (
          <li key={`${item.fieldId}-${index}`}>
            <button
              type="button"
              className="form-error-summary__link"
              onClick={() => {
                if (typeof item.onClick === 'function') {
                  item.onClick()
                } else {
                  document.getElementById(item.fieldId)?.focus()
                }
              }}
            >
              {item.label ? <strong>{item.label}: </strong> : null}
              {item.message}
            </button>
          </li>
        ))}
      </ul>
    </div>
  )
}

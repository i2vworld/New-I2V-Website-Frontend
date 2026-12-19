import { Button } from './Button'

function FallbackErrorIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      width="24"
      height="24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      <path d="M12 3 2.8 20h18.4L12 3z" />
      <path d="M12 9v5" />
      <path d="M12 17h.01" />
    </svg>
  )
}

export function ErrorState({
  variant = 'default',
  icon,
  illustration,
  eyebrow,
  title,
  description,
  code,
  note,
  onRetry,
  primaryAction,
  secondaryAction,
  headingLevel = 2,
  ariaLive,
  className = '',
  ...rest
}) {
  const isCompact = variant === 'compact'
  const level = Math.min(6, Math.max(1, Number(headingLevel) || 2))
  const Heading = `h${level}`
  const liveValue = ariaLive === true ? 'assertive' : ariaLive
  const liveProps =
    liveValue === 'assertive' || liveValue === 'polite'
      ? {
          role: liveValue === 'assertive' ? 'alert' : 'status',
          'aria-live': liveValue,
          'aria-atomic': 'true',
        }
      : {}

  let visual = null

  if (!isCompact && illustration) {
    visual = (
      <div className="error-state__illustration" aria-hidden="true">
        {illustration}
      </div>
    )
  } else if (icon) {
    visual = (
      <span className="error-state__icon" aria-hidden="true">
        {icon}
      </span>
    )
  } else {
    visual = (
      <span className="error-state__icon" aria-hidden="true">
        <FallbackErrorIcon />
      </span>
    )
  }

  const primary = onRetry ? (
    <Button type="button" onClick={onRetry}>
      Try again
    </Button>
  ) : (
    primaryAction
  )

  return (
    <div
      className={[
        'error-state',
        isCompact ? 'error-state--compact' : '',
        className,
      ]
        .filter(Boolean)
        .join(' ')}
      {...liveProps}
      {...rest}
    >
      {visual}

      {code ? <span className="error-state__code">{code}</span> : null}

      {eyebrow ? <p className="error-state__eyebrow">{eyebrow}</p> : null}

      {title ? <Heading className="error-state__title">{title}</Heading> : null}

      {description ? (
        <p className="error-state__description">{description}</p>
      ) : null}

      {note ? <p className="error-state__note">{note}</p> : null}

      {primary || secondaryAction ? (
        <div className="error-state__actions">
          {primary}
          {secondaryAction}
        </div>
      ) : null}
    </div>
  )
}

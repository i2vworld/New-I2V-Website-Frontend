export function SectionHeading({
  eyebrow,
  title,
  description,
  align = 'left',
  light = false,
  children,
}) {
  const className = [
    'pg-section-heading',
    align === 'center' ? 'pg-section-heading--center' : '',
    light ? 'pg-section-heading--light' : '',
  ]
    .filter(Boolean)
    .join(' ')

  return (
    <div className={className}>
      {eyebrow ? <p className="pg-eyebrow">{eyebrow}</p> : null}
      <h2 className="pg-section-title">{title}</h2>
      {description ? (
        <p className="pg-section-description">{description}</p>
      ) : null}
      {children}
    </div>
  )
}

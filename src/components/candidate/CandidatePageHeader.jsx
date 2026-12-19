export function CandidatePageHeader({
  eyebrow,
  title,
  description,
  status,
  statusTone = 'neutral',
  actions,
  notice,
}) {
  return (
    <header className="candidate-page-header">
      <div className="u-container">
        <div className="candidate-page-header__meta">
          {eyebrow ? <p className="eyebrow">{eyebrow}</p> : null}
          {status ? (
            <span className={`badge badge--${statusTone}`}>{status}</span>
          ) : null}
        </div>

        <h1>{title}</h1>

        {description ? (
          <p className="candidate-page-header__description">{description}</p>
        ) : null}

        {actions ? (
          <div className="candidate-page-header__actions">{actions}</div>
        ) : null}

        {notice ? (
          <p className="candidate-page-header__notice" role="note">
            {notice}
          </p>
        ) : null}
      </div>
    </header>
  )
}

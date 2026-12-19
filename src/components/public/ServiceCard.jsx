import { Link } from 'react-router-dom'

export function ServiceCard({ service, linkTo = `/services#${service.id}` }) {
  return (
    <article className="pg-card pg-service-card">
      <div className="pg-card__top">
        <span className="pg-index">{service.number}</span>
        <span className="pg-tag">SERVICE</span>
      </div>

      <h3 className="pg-card__title">{service.title}</h3>
      <p className="pg-card__text">{service.summary}</p>

      <Link to={linkTo} className="pg-link pg-card__footer">
        Explore capability <span aria-hidden="true">→</span>
      </Link>
    </article>
  )
}

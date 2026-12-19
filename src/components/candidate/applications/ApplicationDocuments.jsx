import { candidateApplicationsContent } from '../../../content/candidateApplications'

const { review } = candidateApplicationsContent

export function ApplicationDocuments({ categories }) {
  return (
    <section
      className="candidate-application-documents"
      aria-labelledby="application-documents-title"
    >
      <h2 id="application-documents-title">{review.documentsTitle}</h2>
      <p className="candidate-application-documents__note">
        {review.documentsNote}
      </p>

      <ul className="candidate-application-documents__grid">
        {categories.map((category) => (
          <li key={category.id} className="candidate-application-document">
            <div>
              <h3>{category.title}</h3>
              <p>{category.description}</p>
            </div>
            <span className="badge badge--neutral">
              {review.documentEmptyState}
            </span>
          </li>
        ))}
      </ul>
    </section>
  )
}

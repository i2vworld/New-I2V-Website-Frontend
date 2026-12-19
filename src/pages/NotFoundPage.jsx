import { Link } from 'react-router-dom'
import { Button } from '../components/ui'

export default function NotFoundPage() {
  return (
    <main className="not-found">
      <div className="not-found__panel">
        <p className="eyebrow">404</p>
        <h1 className="not-found__title">Page not found</h1>
        <p className="not-found__text">
          The page you requested does not exist or has moved.
        </p>

        <div className="not-found__actions">
          <Button as={Link} to="/">
            Back to public site
          </Button>
        </div>
      </div>
    </main>
  )
}

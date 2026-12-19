import { useState } from 'react'
import { Link } from 'react-router-dom'
import { candidateApplicationsContent } from '../../../content/candidateApplications'
import { isApplicationSubmissionEnabled } from '../../../lib/applications'
import { Button, Card, Checkbox } from '../../ui'

const { submit } = candidateApplicationsContent

export function ApplicationSubmitPanel({
  cancelHref,
  onSubmit,
  submitting = false,
  submitNotice = '',
  submitLabel,
}) {
  const [confirmed, setConfirmed] = useState(false)
  const [notice, setNotice] = useState('')

  const canSubmit = isApplicationSubmissionEnabled(confirmed)

  const handleConfirmationChange = (event) => {
    setConfirmed(event.target.checked)
    setNotice('')
  }

  const handleSubmit = (event) => {
    event.preventDefault()

    if (!canSubmit || submitting) {
      return
    }

    if (onSubmit) {
      onSubmit()
      return
    }

    setNotice(submit.pendingNotice)
  }

  const message = submitNotice || notice

  return (
    <Card className="candidate-application-submit" padded>
      <h2>{submit.title}</h2>
      <p className="candidate-application-submit__description">
        {submit.description}
      </p>

      <form
        className="candidate-application-submit__form"
        onSubmit={handleSubmit}
        noValidate
      >
        <Checkbox
          id="application-confirmation"
          name="confirmation"
          label={submit.confirmationLabel}
          hint={submit.confirmationHint}
          checked={confirmed}
          onChange={handleConfirmationChange}
          required
        />

        <div className="candidate-application-submit__actions">
          <Button type="submit" disabled={!canSubmit || submitting}>
            {submitting ? 'Submitting…' : submitLabel || submit.submitLabel}
          </Button>
          {cancelHref ? (
            <Button as={Link} to={cancelHref} variant="secondary">
              {submit.cancelLabel}
            </Button>
          ) : null}
        </div>
      </form>

      {message ? (
        <p className="candidate-application-submit__notice" role="status">
          {message}
        </p>
      ) : null}
    </Card>
  )
}

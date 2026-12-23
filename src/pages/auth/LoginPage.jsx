import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowLeft, LogIn, ShieldCheck } from 'lucide-react'
import i2vLogo from '../../assets/brand/i2v-logo.png'
import { LoginMascot } from '../../components/auth/LoginMascot'
import { Button, Input, PasswordInput } from '../../components/ui'
import { company } from '../../content/company'
import { hrmsAuthConfig } from '../../content/employeeAccess'
import { EMAIL_PATTERN } from '../../lib/validation'

const pendingTraditionalMessage =
  'Sign-in is not available yet. No session was created.'

const pendingSsoMessage =
  'GroundOps SSO is not available yet. No redirect or session was started.'

const pendingResetMessage =
  'Password reset is not available yet. Please contact your HR administrator.'

export default function LoginPage() {
  const [identifier, setIdentifier] = useState('')
  const [password, setPassword] = useState('')
  const [errors, setErrors] = useState({})
  const [notice, setNotice] = useState(null)

  useEffect(() => {
    const previousTitle = document.title
    document.title = 'Employee Login | I2V HRMS'
    return () => {
      document.title = previousTitle
    }
  }, [])

  const updateIdentifier = (value) => {
    setIdentifier(value)
    setErrors((current) => ({ ...current, identifier: '' }))
    setNotice(null)
  }

  const updatePassword = (value) => {
    setPassword(value)
    setErrors((current) => ({ ...current, password: '' }))
    setNotice(null)
  }

  const handleTraditionalSubmit = (event) => {
    event.preventDefault()

    const nextErrors = {}
    const cleanIdentifier = identifier.trim()

    if (!cleanIdentifier) {
      nextErrors.identifier = 'Enter your employee ID or email address.'
    } else if (
      cleanIdentifier.includes('@') &&
      !EMAIL_PATTERN.test(cleanIdentifier)
    ) {
      nextErrors.identifier = 'Enter a valid email address.'
    }

    if (!password) {
      nextErrors.password = 'Enter your password.'
    }

    setErrors(nextErrors)

    if (Object.keys(nextErrors).length) {
      setNotice(null)
      return
    }

    setNotice({ type: 'info', message: pendingTraditionalMessage })
  }

  const handleSsoLogin = () => {
    setErrors({})
    setNotice({ type: 'info', message: pendingSsoMessage })
  }

  const handleForgotPassword = () => {
    if (hrmsAuthConfig.forgotPasswordPath) {
      window.location.assign(hrmsAuthConfig.forgotPasswordPath)
      return
    }

    setNotice({ type: 'info', message: pendingResetMessage })
  }

  return (
    <main className="login-page" aria-labelledby="login-card-title">
      <aside
        className="login-brand-panel"
        aria-label={`${company.name} secure employee access`}
      >
        <div className="login-brand-panel__stage">
          <LoginMascot />
          <h1 className="login-brand-panel__heading">
            <span className="login-brand-panel__heading-line login-brand-panel__heading-line--secondary">
              Let&apos;s Get to Work.
            </span>
          </h1>
          <p className="login-brand-panel__description">
            Building smart solutions through technology, innovation, and
            digital transformation.
          </p>
        </div>

        <p className="login-brand-panel__footer">
          &copy; {new Date().getFullYear()} {company.legalName}
        </p>
      </aside>

      <section className="login-main">
        <div className="login-panel">
          <div className="login-panel__topbar">
            <Link to="/" className="login-back-link">
              <ArrowLeft size={15} aria-hidden="true" />
              Back
            </Link>
          </div>

          <div className="login-card">
            <header className="login-card__head">
              <img
                className="login-card__logo"
                src={i2vLogo}
                alt=""
                aria-hidden="true"
                draggable="false"
              />
              <h1 id="login-card-title" className="login-card__title">
                Welcome to I2V
              </h1>
            </header>

            {notice ? (
              <div
                className={`login-notice login-notice--${notice.type}`}
                role="status"
                aria-live="polite"
              >
                <p>{notice.message}</p>
              </div>
            ) : null}

            <form
              className="login-form"
              onSubmit={handleTraditionalSubmit}
              noValidate
            >
              <Input
                label="Employee ID or Email"
                type="text"
                name="identifier"
                autoComplete="username"
                inputMode="text"
                value={identifier}
                onChange={(event) => updateIdentifier(event.target.value)}
                error={errors.identifier}
                required
                placeholder="Enter your employee ID or email"
              />

              <PasswordInput
                label="Password"
                name="password"
                autoComplete="current-password"
                value={password}
                onChange={(event) => updatePassword(event.target.value)}
                error={errors.password}
                required
                placeholder="Enter your password"
              />

              <div className="login-form__meta">
                <button
                  type="button"
                  className="login-link"
                  onClick={handleForgotPassword}
                >
                  Forgot password?
                </button>
              </div>

              <Button
                type="submit"
                block
                className="login-action login-action--primary"
              >
                <LogIn size={16} aria-hidden="true" />
                Login
              </Button>
            </form>

            <div className="login-divider" aria-hidden="true">
              <span>or</span>
            </div>

            <Button
              type="button"
              variant="secondary"
              block
              className="login-action login-action--sso"
              onClick={handleSsoLogin}
            >
              <ShieldCheck size={16} aria-hidden="true" />
              Login with SSO GroundOps
            </Button>
          </div>
        </div>
      </section>
    </main>
  )
}

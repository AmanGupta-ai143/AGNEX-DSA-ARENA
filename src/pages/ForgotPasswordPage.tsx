import { useState } from 'react'
import { useDocumentTitle } from '../hooks/useDocumentTitle.ts'
import type { FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../auth/useAuth.ts'
import EmptyState from '../components/EmptyState.tsx'

function ForgotPasswordPage() {
  useDocumentTitle('Reset your password | AGNEX')
  const { isConfigured, requestPasswordReset } = useAuth()
  const [email, setEmail] = useState('')
  const [isPending, setIsPending] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [sent, setSent] = useState(false)

  if (!isConfigured) {
    return (
      <div className="page">
        <EmptyState
          title="Accounts are not available yet"
          message="Password reset will work once accounts are switched on."
        >
          <Link to="/sheets" className="primary-button">
            Explore sheets
          </Link>
        </EmptyState>
      </div>
    )
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError(null)
    setIsPending(true)
    const result = await requestPasswordReset(email.trim())
    setIsPending(false)
    if (!result.ok) {
      setError(result.message)
      return
    }
    setSent(true)
  }

  return (
    <div className="page auth-page">
      <header className="page-header">
        <h1>Reset your password</h1>
        <p className="page-intro">
          Enter your email and we will send you a link to choose a new password.
        </p>
      </header>

      <form className="auth-form" onSubmit={handleSubmit}>
        <div className="form-field">
          <label htmlFor="forgot-email">Email</label>
          <input
            id="forgot-email"
            type="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            autoComplete="email"
            maxLength={254}
            required
          />
        </div>

        <div role="alert" aria-live="assertive">
          {error && <p className="form-error">{error}</p>}
        </div>
        <div role="status" aria-live="polite">
          {sent && (
            <p className="form-notice">
              If an account exists for that email, a reset link is on its way.
            </p>
          )}
        </div>

        <button type="submit" className="primary-button auth-form__submit" disabled={isPending}>
          {isPending ? 'Please wait...' : 'Send reset link'}
        </button>

        <p className="auth-form__switch">
          <Link to="/login">Back to log in</Link>
        </p>
      </form>
    </div>
  )
}

export default ForgotPasswordPage

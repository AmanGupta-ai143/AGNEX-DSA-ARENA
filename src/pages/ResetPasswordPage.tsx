import { Link, useNavigate } from 'react-router-dom'
import { useDocumentTitle } from '../hooks/useDocumentTitle.ts'
import { useAuth } from '../auth/useAuth.ts'
import EmptyState from '../components/EmptyState.tsx'
import PasswordForm from '../components/PasswordForm.tsx'

/**
 * Landing page for the emailed reset link. By the time this renders, the
 * library has already exchanged the one-time code in the URL for a session.
 * No session means the link was invalid, expired, or already used.
 */
function ResetPasswordPage() {
  useDocumentTitle('Choose a new password | AGNEX')
  const { isConfigured, isLoading, user, updatePassword } = useAuth()
  const navigate = useNavigate()

  if (isLoading && isConfigured) {
    return (
      <div className="page">
        <p className="results-count" role="status">
          Checking your link...
        </p>
      </div>
    )
  }

  if (!isConfigured || !user) {
    return (
      <div className="page">
        <EmptyState
          title="This link is not valid"
          message="It may have expired or already been used. Request a new reset link to continue."
        >
          <Link to="/forgot-password" className="primary-button">
            Request a new link
          </Link>
        </EmptyState>
      </div>
    )
  }

  return (
    <div className="page auth-page">
      <header className="page-header">
        <h1>Choose a new password</h1>
        <p className="page-intro">You are signed in as {user.email}.</p>
      </header>

      <PasswordForm
        idPrefix="reset"
        submitLabel="Update password"
        onSubmit={updatePassword}
        onSuccess={() =>
          navigate('/account', { replace: true, state: { notice: 'Your password was updated.' } })
        }
      />
    </div>
  )
}

export default ResetPasswordPage

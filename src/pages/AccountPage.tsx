import { useLocation } from 'react-router-dom'
import { useDocumentTitle } from '../hooks/useDocumentTitle.ts'
import { useAuth } from '../auth/useAuth.ts'
import PasswordForm from '../components/PasswordForm.tsx'
import { useState } from 'react'

function AccountPage() {
  useDocumentTitle('Your account | AGNEX')
  const { user, updatePassword, signOut } = useAuth()
  const location = useLocation()
  const stateNotice = (location.state as { notice?: string } | null)?.notice ?? null
  const [notice, setNotice] = useState<string | null>(stateNotice)

  return (
    <div className="page auth-page">
      <header className="page-header">
        <h1>Your account</h1>
        <p className="page-intro">{user?.email}</p>
      </header>

      <div role="status" aria-live="polite">
        {notice && <p className="form-notice account-notice">{notice}</p>}
      </div>

      <h2 className="account-heading">Change password</h2>
      <PasswordForm
        idPrefix="account"
        submitLabel="Update password"
        onSubmit={updatePassword}
        onSuccess={() => setNotice('Your password was updated.')}
      />

      <h2 className="account-heading">Session</h2>
      <button type="button" className="secondary-button" onClick={() => void signOut()}>
        Log out
      </button>
    </div>
  )
}

export default AccountPage

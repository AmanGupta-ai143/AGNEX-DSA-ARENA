import { useState } from 'react'
import { useDocumentTitle } from '../hooks/useDocumentTitle.ts'
import type { FormEvent } from 'react'
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom'
import EmptyState from '../components/EmptyState.tsx'
import { useAuth } from '../auth/useAuth.ts'
import { getSafeRedirectPath } from '../utils/safeRedirect.ts'

type AuthMode = 'login' | 'signup'

const COPY: Record<AuthMode, { title: string; intro: string; submit: string }> = {
  login: {
    title: 'Log in',
    intro: 'Welcome back. Log in to manage your AGNEX account.',
    submit: 'Log in',
  },
  signup: {
    title: 'Create your account',
    intro: 'Create your AGNEX account. It takes a minute.',
    submit: 'Create account',
  },
}

function AuthPage({ mode }: { mode: AuthMode }) {
  useDocumentTitle(mode === 'login' ? 'Log in | AGNEX' : 'Create your account | AGNEX')
  const { isConfigured, isLoading, user, signIn, signUp } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const redirectTo = getSafeRedirectPath(location.search)

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [isPending, setIsPending] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [notice, setNotice] = useState<string | null>(null)

  if (!isConfigured) {
    return (
      <div className="page">
        <EmptyState
          title="Accounts are not available yet"
          message="You can still explore every sheet. Accounts are not switched on yet."
        >
          <Link to="/sheets" className="primary-button">
            Explore sheets
          </Link>
        </EmptyState>
      </div>
    )
  }

  if (!isLoading && user) return <Navigate to={redirectTo} replace />

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError(null)
    setNotice(null)
    setIsPending(true)

    const trimmedEmail = email.trim()
    const result =
      mode === 'login'
        ? await signIn(trimmedEmail, password)
        : await signUp(trimmedEmail, password)

    setIsPending(false)

    if (!result.ok) {
      setError(result.message)
      return
    }
    if (mode === 'signup' && result.needsEmailConfirmation) {
      setPassword('')
      setNotice('Check your email to confirm your account, then log in.')
      return
    }
    navigate(redirectTo, { replace: true })
  }

  const copy = COPY[mode]
  const otherPath = mode === 'login' ? '/signup' : '/login'

  return (
    <div className="page auth-page">
      <header className="page-header">
        <h1>{copy.title}</h1>
        <p className="page-intro">{copy.intro}</p>
      </header>

      <form className="auth-form" onSubmit={handleSubmit}>
        <div className="form-field">
          <label htmlFor="auth-email">Email</label>
          <input
            id="auth-email"
            type="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            autoComplete="email"
            maxLength={254}
            required
          />
        </div>

        <div className="form-field">
          <label htmlFor="auth-password">Password</label>
          <input
            id="auth-password"
            type="password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
            minLength={8}
            maxLength={72}
            required
          />
          {mode === 'signup' && (
            <p className="form-hint">Use at least 8 characters.</p>
          )}
        </div>

        <div role="alert" aria-live="assertive">
          {error && <p className="form-error">{error}</p>}
        </div>
        <div role="status" aria-live="polite">
          {notice && <p className="form-notice">{notice}</p>}
        </div>

        <button type="submit" className="primary-button auth-form__submit" disabled={isPending}>
          {isPending ? 'Please wait...' : copy.submit}
        </button>

        {mode === 'login' && (
          <p className="auth-form__switch">
            <Link to="/forgot-password">Forgot your password?</Link>
          </p>
        )}

        <p className="auth-form__switch">
          {mode === 'login' ? 'New to AGNEX?' : 'Already have an account?'}{' '}
          <Link to={`${otherPath}${location.search}`}>
            {mode === 'login' ? 'Create an account' : 'Log in'}
          </Link>
        </p>
      </form>
    </div>
  )
}

export default AuthPage

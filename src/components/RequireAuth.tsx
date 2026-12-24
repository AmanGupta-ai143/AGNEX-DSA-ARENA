import type { ReactNode } from 'react'
import { Link, Navigate, useLocation } from 'react-router-dom'
import { useAuth } from '../auth/useAuth.ts'
import EmptyState from './EmptyState.tsx'

/** Wraps pages that only make sense for a signed-in user. */
function RequireAuth({ children }: { children: ReactNode }) {
  const { isConfigured, isLoading, user } = useAuth()
  const location = useLocation()

  if (!isConfigured) {
    return (
      <div className="page">
        <EmptyState
          title="Accounts are not available yet"
          message="This page needs an account. You can still explore every sheet."
        >
          <Link to="/sheets" className="primary-button">
            Explore sheets
          </Link>
        </EmptyState>
      </div>
    )
  }

  if (isLoading) {
    return (
      <div className="page">
        <p className="results-count" role="status">
          Loading...
        </p>
      </div>
    )
  }

  if (!user) {
    return <Navigate to={`/login?next=${encodeURIComponent(location.pathname)}`} replace />
  }

  return <>{children}</>
}

export default RequireAuth

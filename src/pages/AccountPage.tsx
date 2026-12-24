import { useMemo, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { useArenaProgress } from '../arena/progressStore.ts'
import { ARENA_QUESTION_BANK } from '../arena/questions.ts'
import { useArenaStudy } from '../arena/studyStore.ts'
import { useAuth } from '../auth/useAuth.ts'
import PasswordForm from '../components/PasswordForm.tsx'
import { useDocumentTitle } from '../hooks/useDocumentTitle.ts'
import '../styles/arena.css'

function AccountPage() {
  useDocumentTitle('Your account | AGNEX')
  const { user, updatePassword, signOut } = useAuth()
  const { progress } = useArenaProgress()
  const { isCloud, notesMap, attempts } = useArenaStudy()
  const location = useLocation()
  const stateNotice = (location.state as { notice?: string } | null)?.notice ?? null
  const [notice, setNotice] = useState<string | null>(stateNotice)

  const summary = useMemo(() => {
    const records = Object.values(progress)
    return {
      solvedManual: records.filter((r) => r.status === 'solved').length,
      attempted: records.filter((r) => r.status === 'attempted').length,
      bookmarked: records.filter((r) => r.bookmarked).length,
      judgeVerified: attempts.filter((a) => a.verificationSource === 'judge_verified' && a.outcome === 'accepted').length,
      notesCount: Object.keys(notesMap).length,
      attemptsCount: attempts.length,
    }
  }, [progress, notesMap, attempts])

  return (
    <div className="page auth-page">
      <header className="page-header">
        <h1>Your account</h1>
        <p className="page-intro">{user?.email}</p>
      </header>

      <div role="status" aria-live="polite">
        {notice && <p className="form-notice account-notice">{notice}</p>}
      </div>

      <section className="account-arena-card" aria-label="DSA Arena profile summary">
        <div className="arena-panel__row">
          <h2>DSA Arena Profile</h2>
          <span className="arena-local-badge">
            {isCloud ? 'Supabase RLS synced' : 'Browser local'}
          </span>
        </div>
        <dl className="account-arena-stats">
          <div>
            <dt>Solved (Manual)</dt>
            <dd>
              {summary.solvedManual} / {ARENA_QUESTION_BANK.length}
            </dd>
          </div>
          <div>
            <dt>Attempted</dt>
            <dd>{summary.attempted}</dd>
          </div>
          <div>
            <dt>Judge-Verified</dt>
            <dd>{summary.judgeVerified}</dd>
          </div>
          <div>
            <dt>Bookmarked</dt>
            <dd>{summary.bookmarked}</dd>
          </div>
          <div>
            <dt>Study Notes</dt>
            <dd>{summary.notesCount}</dd>
          </div>
          <div>
            <dt>Logged Attempts</dt>
            <dd>{summary.attemptsCount}</dd>
          </div>
        </dl>
        <div className="account-arena-links">
          <Link to="/arena/dashboard" className="primary-button">
            Open Arena Dashboard
          </Link>
          <Link to="/arena/roadmap" className="secondary-button">
            View 19-Stage Roadmap
          </Link>
        </div>
      </section>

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

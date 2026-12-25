import { useState, type CSSProperties, type FormEvent } from 'react'
import { useAuth } from '../auth/useAuth.ts'
import { SHEETS } from '../data/sheets.ts'
import { useDocumentTitle } from '../hooks/useDocumentTitle.ts'
import { dailyCounts, isSolved, PLATFORM_NAMES, parseProblemUrl, sheetProgress, type Status } from '../tracker/progress.ts'
import { useEntries } from '../tracker/useEntries.ts'
import '../styles/tracker.css'

const STATUS_NAMES: Record<Status, string> = { solved: 'Solved', attempted: 'Attempted', revision: 'Need revision' }

function Tracker() {
  const { entries, loading, error, save, remove, importLocal, pending, isCloud } = useEntries()
  const [link, setLink] = useState('')
  const [title, setTitle] = useState('')
  const [status, setStatus] = useState<Status>('solved')
  const [sheets, setSheets] = useState<string[]>([])
  const [message, setMessage] = useState('')

  async function handleSubmit(event: FormEvent) {
    event.preventDefault()
    const parsed = parseProblemUrl(link)
    if (!parsed) return setMessage('Paste a LeetCode, GeeksforGeeks or Code360 problem link.')
    const existing = entries.find((e) => e.url === parsed.url)
    const name = title.trim() || existing?.title || parsed.url.split('/').pop()!.replaceAll('-', ' ')
    const tags = [...new Set([...(existing?.sheets ?? []), ...sheets])]
    if (!(await save({ ...parsed, title: name, status, sheets: tags, solvedAt: null }))) return
    setMessage(existing ? 'Updated. This problem is still counted once.' : 'Added.')
    setLink('')
    setTitle('')
  }

  if (loading) return <p role="status">Loading your progress...</p>

  const solved = entries.filter(isSolved)
  const days = dailyCounts(entries, 84)
  const week = days.slice(-7).reduce((sum, d) => sum + d.count, 0)

  return (
    <div className="tracker">
      <p className="tracker-note">
        {isCloud ? 'Saved to your account.' : 'Saved in this browser only.'}
      </p>
      {error && <p className="form-error" role="alert">{error}</p>}

      {pending > 0 && (
        <div className="tracker-card tracker-import">
          <p>Problems saved in this browser: {pending}. Add them to your account only if they are yours.</p>
          <button type="button" className="primary-button" onClick={() => void importLocal()}>Add to my account</button>
        </div>
      )}

      <dl className="tracker-stats">
        <div><dt>Problems solved</dt><dd>{solved.length}</dd></div>
        <div><dt>Solved today</dt><dd>{days.at(-1)!.count}</dd></div>
        <div><dt>Last 7 days</dt><dd>{week}</dd></div>
      </dl>

      <details className="tracker-add">
        <summary className="primary-button">+ Add problem</summary>
          <form className="tracker-card tracker-form" onSubmit={handleSubmit}>
            <label>Problem link<input type="url" required placeholder="https://leetcode.com/problems/two-sum" value={link} onChange={(e) => setLink(e.target.value)} /></label>
            <label>Title (optional)<input maxLength={200} value={title} onChange={(e) => setTitle(e.target.value)} /></label>
            <label>
              Status
              <select value={status} onChange={(e) => setStatus(e.target.value as Status)}>
                {Object.entries(STATUS_NAMES).map(([id, name]) => <option key={id} value={id}>{name}</option>)}
              </select>
            </label>
            <fieldset>
              <legend>Which of your sheets include it?</legend>
              {SHEETS.map((sheet) => (
                <label key={sheet.id} className="chip">
                  <input
                    type="checkbox"
                    checked={sheets.includes(sheet.id)}
                    onChange={(e) =>
                      setSheets(e.target.checked ? [...sheets, sheet.id] : sheets.filter((id) => id !== sheet.id))
                    }
                  />
                  {sheet.name}
                </label>
              ))}
            </fieldset>
            <button type="submit" className="primary-button">Save problem</button>
            <p role="status">{message}</p>
          </form>
      </details>

      <h2>Sheet progress</h2>
      <ul className="tracker-sheets">
        {SHEETS.map((sheet) => {
          const p = sheetProgress(entries, sheet.id, sheet.totalQuestions)
          return (
            <li key={sheet.id} className="tracker-card">
              <div className="ring" style={{ '--value': p.percent ?? 0 } as CSSProperties}>
                <span>{p.percent === null ? '—' : `${p.percent}%`}</span>
              </div>
              <div>
                <h3>{sheet.name}</h3>
                <p>
                  {p.percent === null
                    ? `${p.solved} solved, total not confirmed`
                    : `${p.solved} of ${sheet.totalQuestions} solved · ${p.remaining} left`}
                </p>
              </div>
            </li>
          )
        })}
      </ul>

      <div className="tracker-columns">
        <section>
          <h2>Last 12 weeks</h2>
          <div className="tracker-card">
            <div className="heatmap" role="img" aria-label={`${days.reduce((n, d) => n + d.count, 0)} problems solved in 12 weeks`}>
              {days.map((d) => (
                <span key={d.key} data-level={Math.min(d.count, 3)} title={`${d.key}: ${d.count}`} />
              ))}
            </div>
          </div>

          <h2>Recent problems</h2>
          <div className="tracker-card">
            {entries.length === 0 && <p>No problems recorded yet.</p>}
            <ul className="tracker-list">
              {entries.slice(0, 20).map((entry) => (
                <li key={entry.url}>
                  <div>
                    <a href={entry.url} target="_blank" rel="noopener noreferrer">{entry.title}</a>
                    <p>{PLATFORM_NAMES[entry.platform]} · {STATUS_NAMES[entry.status]} · manual</p>
                  </div>
                  <button type="button" onClick={() => void remove(entry.url)} aria-label={`Remove ${entry.title}`}>Remove</button>
                </li>
              ))}
            </ul>
          </div>
        </section>
      </div>

      <h2>Connected coding platforms</h2>
      <ul className="tracker-platforms">
        {Object.entries(PLATFORM_NAMES).map(([id, name]) => (
          <li key={id} className="tracker-card">
            <h3>{name}</h3>
            <span className="badge">Sync not supported yet</span>
            <p>{solved.filter((e) => e.platform === id).length} solved (manual) · Last synced: never</p>
          </li>
        ))}
      </ul>
    </div>
  )
}

function DashboardPage() {
  useDocumentTitle('My DSA Progress | AGNEX')
  const { user, isLoading } = useAuth()
  return (
    <div className="page">
      <header className="page-header"><h1>My DSA Progress</h1></header>
      {/* The key reloads the data when the signed-in student changes. */}
      {!isLoading && <Tracker key={user?.id ?? 'guest'} />}
    </div>
  )
}

export default DashboardPage

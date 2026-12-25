import { Link } from 'react-router-dom'
import { useDocumentTitle } from '../../hooks/useDocumentTitle.ts'
import ArenaDemoNotice from '../components/ArenaDemoNotice.tsx'

function ArenaSubmissionsPage() {
  useDocumentTitle('My Submissions | AGNEX DSA Arena')

  return (
    <section className="arena-section" aria-labelledby="arena-submissions-heading">
      <div className="arena-section__head">
        <h2 id="arena-submissions-heading">My Submissions</h2>
        <span className="arena-pill arena-pill--preview">Judge Offline</span>
      </div>

      <ArenaDemoNotice tag="Security" tone="info" title="No client-side or server-side execution yet.">
        AGNEX never executes submitted code inside the main application server. Real submissions,
        verdicts, execution times, and memory usage will appear here once an isolated sandboxed
        judge (e.g. Judge0 behind a secure proxy) is integrated in Phase 8.
      </ArenaDemoNotice>

      <div className="arena-table-wrap" style={{ marginTop: 18 }}>
        <table className="arena-table">
          <thead>
            <tr>
              <th>Problem</th>
              <th>Language</th>
              <th>Verdict</th>
              <th>Runtime</th>
              <th>Memory</th>
              <th>Submitted</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td colSpan={6}>
                <div className="arena-empty">
                  <h3>No submissions recorded</h3>
                  <p>
                    Manual progress checks and verified accepted submissions will always be tracked
                    separately once the Arena judge and database tables are active.
                  </p>
                  <div className="arena-empty__actions">
                    <Link to="/arena/questions" className="arena-button">
                      View Question Bank
                    </Link>
                    <Link to="/arena" className="arena-button arena-button--quiet">
                      Back to Dashboard
                    </Link>
                  </div>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </section>
  )
}

export default ArenaSubmissionsPage

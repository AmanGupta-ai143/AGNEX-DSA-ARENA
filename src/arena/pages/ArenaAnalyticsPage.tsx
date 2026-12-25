import { Link } from 'react-router-dom'
import { useDocumentTitle } from '../../hooks/useDocumentTitle.ts'
import {
  ARENA_DIFFICULTIES,
  ARENA_TOPICS,
  TOTAL_PLANNED_QUESTIONS,
} from '../arenaData.ts'
import { getPublishedCountByTopic } from '../data/questionFilters.ts'
import ArenaDemoNotice from '../components/ArenaDemoNotice.tsx'

const WEEK_DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'] as const

function ArenaAnalyticsPage() {
  useDocumentTitle('Performance Analytics | AGNEX DSA Arena')

  return (
    <div>
      <section className="arena-section" aria-labelledby="arena-analytics-heading">
        <div className="arena-section__head">
          <h2 id="arena-analytics-heading">Performance Analytics</h2>
          <span className="arena-pill arena-pill--preview">No Saved Data</span>
        </div>

        <ArenaDemoNotice tag="Honest Metrics" tone="info">
          Analytics intentionally show empty placeholders instead of fabricated charts. Real metrics
          will compute from authenticated student progress and verified submissions (Phases 6–10).
        </ArenaDemoNotice>

        <div className="arena-grid arena-grid--stats" style={{ marginTop: 18 }}>
          <article className="arena-card">
            <p className="arena-kpi__label">Acceptance Rate</p>
            <p className="arena-kpi__value">—</p>
            <p className="arena-kpi__hint">0 submissions</p>
          </article>
          <article className="arena-card">
            <p className="arena-kpi__label">Verified Solved</p>
            <p className="arena-kpi__value">0</p>
            <p className="arena-kpi__hint">Judge integration pending</p>
          </article>
          <article className="arena-card">
            <p className="arena-kpi__label">Manual Completed</p>
            <p className="arena-kpi__value">0</p>
            <p className="arena-kpi__hint">Tracked separately</p>
          </article>
          <article className="arena-card">
            <p className="arena-kpi__label">Total Planned</p>
            <p className="arena-kpi__value">{TOTAL_PLANNED_QUESTIONS}</p>
            <p className="arena-kpi__hint">Across 18 categories</p>
          </article>
        </div>
      </section>

      <section className="arena-section" aria-label="Difficulty and activity breakdowns">
        <div className="arena-grid arena-grid--2">
          <article className="arena-card">
            <h3>Difficulty Distribution</h3>
            <div style={{ display: 'grid', gap: 12, marginTop: 6 }}>
              {ARENA_DIFFICULTIES.map((diff) => (
                <div key={diff.id} style={{ display: 'grid', gap: 6 }}>
                  <div className="arena-stat-card__top">
                    <span className={`arena-pill arena-pill--${diff.id}`}>{diff.label}</span>
                    <span className="arena-kpi__hint">0 solved</span>
                  </div>
                  <div className="arena-bar" aria-hidden="true">
                    <div
                      className={`arena-bar__fill arena-bar__fill--${diff.id}`}
                      style={{ width: '0%' }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </article>

          <article className="arena-card">
            <h3>Weekly Activity Trend</h3>
            <div
              className="arena-chart-placeholder"
              role="img"
              aria-label="Empty weekly activity trend chart"
            >
              {WEEK_DAYS.map((day) => (
                <div className="arena-chart-placeholder__col" key={day}>
                  <span className="arena-chart-placeholder__bar" />
                  <span className="arena-chart-placeholder__day">{day}</span>
                </div>
              ))}
            </div>
            <p>Submit solved problems after judge integration to populate this chart.</p>
          </article>
        </div>
      </section>

      <section className="arena-section" aria-labelledby="arena-mastery-heading">
        <div className="arena-section__head">
          <h2 id="arena-mastery-heading">Topic Mastery Breakdown</h2>
          <Link to="/arena/topics" className="arena-section__link">
            Open topics →
          </Link>
        </div>

        <div className="arena-table-wrap">
          <table className="arena-table">
            <thead>
              <tr>
                <th>#</th>
                <th>Category</th>
                <th>Sample</th>
                <th>Planned</th>
                <th>Solved</th>
                <th>Completion</th>
              </tr>
            </thead>
            <tbody>
              {ARENA_TOPICS.map((topic) => (
                <tr key={topic.id}>
                  <td style={{ fontFamily: 'var(--font-code)', color: 'var(--cyan)' }}>
                    {topic.categoryNumber}
                  </td>
                  <td>
                    <Link to={`/arena/questions?topic=${topic.id}`} className="arena-section__link">
                      {topic.name}
                    </Link>
                  </td>
                  <td>{getPublishedCountByTopic(topic.id)}</td>
                  <td>{topic.plannedCount}</td>
                  <td>0</td>
                  <td>0%</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  )
}

export default ArenaAnalyticsPage

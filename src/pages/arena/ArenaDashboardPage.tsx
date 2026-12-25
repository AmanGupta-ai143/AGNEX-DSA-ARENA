import { useMemo } from 'react'
import { Link } from 'react-router-dom'
import {
  computeActivityHeatmap,
  computeRecentActivity,
  computeRevisionRecommendations,
  computeStageCompletion,
  computeStreaks,
} from '../../arena/analytics.ts'
import { computeProgressOverview } from '../../arena/filters.ts'
import { useArenaProgress } from '../../arena/progressStore.ts'
import { ARENA_QUESTION_BANK } from '../../arena/questions.ts'
import { useArenaStudy } from '../../arena/studyStore.ts'
import { ARENA_TOPICS } from '../../arena/topics.ts'
import ArenaDifficultyBadge from '../../components/arena/ArenaDifficultyBadge.tsx'
import ProgressBar from '../../components/ProgressBar.tsx'
import { useDocumentTitle } from '../../hooks/useDocumentTitle.ts'

function ArenaDashboardPage() {
  useDocumentTitle('My Activity & Analytics | AGNEX DSA Arena')

  const { progress, statusMap } = useArenaProgress()
  const { isCloud, attempts } = useArenaStudy()

  const overview = useMemo(
    () => computeProgressOverview(ARENA_QUESTION_BANK, statusMap, false),
    [statusMap],
  )
  const streaks = useMemo(() => computeStreaks(progress, attempts), [progress, attempts])
  const heatmap = useMemo(() => computeActivityHeatmap(progress, attempts, 84), [progress, attempts])
  const recentActivity = useMemo(
    () => computeRecentActivity(progress, attempts, 6),
    [progress, attempts],
  )
  const revisionRecs = useMemo(
    () => computeRevisionRecommendations(ARENA_QUESTION_BANK, progress, 5),
    [progress],
  )
  const stageStats = useMemo(
    () => computeStageCompletion(ARENA_TOPICS, ARENA_QUESTION_BANK, statusMap),
    [statusMap],
  )

  const bookmarkedQuestions = useMemo(
    () => ARENA_QUESTION_BANK.filter((q) => progress[q.id]?.bookmarked).slice(0, 6),
    [progress],
  )

  const continueLearning = useMemo(
    () =>
      ARENA_QUESTION_BANK.filter((q) => {
        const rec = progress[q.id]
        return rec && rec.status !== 'solved' && (rec.status === 'attempted' || rec.needsRevision)
      }).slice(0, 4),
    [progress],
  )

  const totalActivityEvents = useMemo(
    () => heatmap.reduce((sum, day) => sum + day.count, 0),
    [heatmap],
  )

  return (
    <div className="ux-page">
      <header className="ux-page-head">
        <div>
          <h1>My Activity &amp; Analytics</h1>
          <p className="ux-muted">
            Real-time progress, learning streaks, and revision recommendations.
          </p>
        </div>
        <span className="arena-local-badge">
          {isCloud ? 'Account synced' : 'Saved in browser'}
        </span>
      </header>

      {/* Top KPI Row */}
      <section className="ux-stats" aria-label="Progress summary">
        <article className="ux-stat">
          <span className="ux-stat__label">Solved / Total</span>
          <strong className="ux-stat__value">
            {overview.solvedCount}{' '}
            <span className="ux-muted-sm arena-mono">/ {overview.totalQuestions}</span>
          </strong>
        </article>
        <article className="ux-stat">
          <span className="ux-stat__label">Easy / Med / Hard</span>
          <strong className="ux-stat__value dash-diff-val arena-mono">
            <span className="arena-text--easy">{overview.solvedByDifficulty.easy}</span>
            <span className="ux-muted-sm">/</span>
            <span className="arena-text--medium">{overview.solvedByDifficulty.medium}</span>
            <span className="ux-muted-sm">/</span>
            <span className="arena-text--hard">{overview.solvedByDifficulty.hard}</span>
          </strong>
        </article>
        <article className="ux-stat">
          <span className="ux-stat__label">Current Streak</span>
          <strong className="ux-stat__value">
            {streaks.currentStreak}{' '}
            <span className="ux-muted-sm">{streaks.currentStreak === 1 ? 'day' : 'days'}</span>
          </strong>
        </article>
        <article className="ux-stat">
          <span className="ux-stat__label">Longest Streak</span>
          <strong className="ux-stat__value">
            {streaks.longestStreak}{' '}
            <span className="ux-muted-sm">{streaks.longestStreak === 1 ? 'day' : 'days'}</span>
          </strong>
        </article>
      </section>

      {/* Activity Heatmap */}
      <section className="ux-card" aria-labelledby="heatmap-heading">
        <div className="ux-card__head">
          <div>
            <h2 id="heatmap-heading">12-Week Activity Heatmap</h2>
            <p className="ux-muted-sm">
              {totalActivityEvents} recorded {totalActivityEvents === 1 ? 'action' : 'actions'}{' '}
              across {streaks.activeDaysTotal}{' '}
              {streaks.activeDaysTotal === 1 ? 'active day' : 'active days'}.
            </p>
          </div>
          <div className="dash-legend arena-mono" aria-hidden="true">
            <span>Less</span>
            <span className="dash-heat-cell" data-level="0" />
            <span className="dash-heat-cell" data-level="1" />
            <span className="dash-heat-cell" data-level="2" />
            <span className="dash-heat-cell" data-level="3" />
            <span className="dash-heat-cell" data-level="4" />
            <span>More</span>
          </div>
        </div>

        <div
          className="dash-heatmap"
          role="img"
          aria-label={`Activity heatmap showing ${totalActivityEvents} actions over the last 84 days`}
        >
          {heatmap.map((day) => (
            <span
              key={day.key}
              className="dash-heat-cell"
              data-level={day.level}
              title={`${day.label} (${day.key}): ${day.count} ${day.count === 1 ? 'action' : 'actions'}`}
            />
          ))}
        </div>
      </section>

      {/* Continue Learning + Revision Recommendations */}
      <div className="ux-two-col">
        <section className="ux-card" aria-label="Continue Learning">
          <div className="ux-card__head">
            <h2>Continue Learning</h2>
            <Link to="/arena/problems" className="arena-text-link">
              All Problems →
            </Link>
          </div>
          {continueLearning.length === 0 ? (
            <p className="ux-muted-sm">
              No in-progress problems yet. Open any problem and mark it Attempted or for Revision
              to pick up where you left off.
            </p>
          ) : (
            <ul className="ux-mini-list">
              {continueLearning.map((q) => (
                <li key={q.id}>
                  <Link to={`/arena/problems/${q.slug}`} className="ux-mini-row">
                    <div>
                      <span className="arena-mono ux-muted-sm">{q.id}</span>
                      <p className="ux-mini-row__title">{q.title}</p>
                    </div>
                    <ArenaDifficultyBadge difficulty={q.difficulty} />
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="ux-card" aria-label="Revision Recommendations">
          <div className="ux-card__head">
            <h2>Revision Recommendations</h2>
            <Link to="/arena/problems?mode=revision" className="arena-text-link">
              Revision Queue →
            </Link>
          </div>
          {revisionRecs.length === 0 ? (
            <p className="ux-muted-sm">
              No revision items yet. Flag tricky problems with the Revision icon or log attempts to
              build smart recommendations.
            </p>
          ) : (
            <ul className="ux-mini-list">
              {revisionRecs.map(({ question, reason }) => (
                <li key={question.id}>
                  <Link to={`/arena/problems/${question.slug}`} className="ux-mini-row">
                    <div>
                      <p className="ux-mini-row__title">{question.title}</p>
                      <span className="ux-muted-sm">{reason}</span>
                    </div>
                    <ArenaDifficultyBadge difficulty={question.difficulty} />
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>

      {/* Bookmarked Questions + Recent Activity */}
      <div className="ux-two-col">
        <section className="ux-card" aria-label="Bookmarked Questions">
          <div className="ux-card__head">
            <h2>Bookmarked Questions</h2>
            <Link to="/arena/problems?mode=bookmarks" className="arena-text-link">
              View all →
            </Link>
          </div>
          {bookmarkedQuestions.length === 0 ? (
            <p className="ux-muted-sm">
              You haven’t bookmarked any problems yet. Click the Bookmark icon on any problem to
              save it here.
            </p>
          ) : (
            <ul className="ux-mini-list">
              {bookmarkedQuestions.map((q) => (
                <li key={q.id}>
                  <Link to={`/arena/problems/${q.slug}`} className="ux-mini-row">
                    <div>
                      <span className="arena-mono ux-muted-sm">{q.id}</span>
                      <p className="ux-mini-row__title">{q.title}</p>
                    </div>
                    <ArenaDifficultyBadge difficulty={q.difficulty} />
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="ux-card" aria-label="Recent Activity">
          <div className="ux-card__head">
            <h2>Recent Activity</h2>
            <span className="ux-muted-sm">{recentActivity.length} recent</span>
          </div>
          {recentActivity.length === 0 ? (
            <p className="ux-muted-sm">
              No recorded activity yet. Solve, attempt, or bookmark a problem to start building your
              activity timeline.
            </p>
          ) : (
            <ul className="ux-mini-list">
              {recentActivity.map((item) => (
                <li key={item.id}>
                  <Link to={`/arena/problems/${item.slug}`} className="ux-mini-row">
                    <div>
                      <p className="ux-mini-row__title">{item.title}</p>
                      <span className="ux-muted-sm">
                        {item.label} · {new Date(item.timestamp).toLocaleDateString()}
                      </span>
                    </div>
                    <ArenaDifficultyBadge difficulty={item.difficulty} />
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>

      {/* 19-Stage Topic Completion */}
      <section className="ux-card" aria-labelledby="stage-completion-heading">
        <div className="ux-card__head">
          <h2 id="stage-completion-heading">Topic-Wise Completion (19 Stages)</h2>
          <Link to="/arena/roadmap" className="arena-text-link">
            Open Roadmap →
          </Link>
        </div>

        <ul className="dash-stage-grid">
          {stageStats.map(({ stage, total, solved, percent }) => (
            <li key={stage.id} className="dash-stage-item">
              <div className="dash-stage-item__head">
                <Link to={`/arena/problems?topic=${stage.id}`} className="ux-problem-link">
                  {stage.stageNumber}. {stage.name}
                </Link>
                <span className="arena-mono ux-muted-sm">
                  {solved}/{total}
                </span>
              </div>
              <ProgressBar percent={percent} label={`${stage.name} completion`} />
            </li>
          ))}
        </ul>
      </section>
    </div>
  )
}

export default ArenaDashboardPage

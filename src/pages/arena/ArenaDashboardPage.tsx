import { useMemo } from 'react'
import { Link } from 'react-router-dom'
import {
  computeProgressOverview,
  computeTopicCounts,
} from '../../arena/filters.ts'
import { useArenaProgress } from '../../arena/progressStore.ts'
import { ARENA_QUESTION_BANK } from '../../arena/questions.ts'
import { ARENA_TOPICS } from '../../arena/topics.ts'
import ArenaProgressOverview from '../../components/arena/ArenaProgressOverview.tsx'
import ProgressBar from '../../components/ProgressBar.tsx'
import { useDocumentTitle } from '../../hooks/useDocumentTitle.ts'

function ArenaDashboardPage() {
  useDocumentTitle('Arena Dashboard | AGNEX')

  const { progress, statusMap } = useArenaProgress()
  const topicCounts = useMemo(() => computeTopicCounts(ARENA_QUESTION_BANK), [])
  const overview = useMemo(
    () => computeProgressOverview(ARENA_QUESTION_BANK, statusMap, false),
    [statusMap],
  )

  const solvedByTopic = useMemo(() => {
    const counts: Record<string, number> = {}
    for (const q of ARENA_QUESTION_BANK) {
      if (statusMap[q.id] === 'solved') {
        counts[q.topicId] = (counts[q.topicId] ?? 0) + 1
      }
    }
    return counts
  }, [statusMap])

  const bookmarkedCount = useMemo(
    () => Object.values(progress).filter((rec) => rec.bookmarked).length,
    [progress],
  )
  const revisionCount = useMemo(
    () =>
      Object.values(progress).filter((rec) => rec.needsRevision || rec.status === 'attempted')
        .length,
    [progress],
  )

  return (
    <div className="arena-page">
      <header className="arena-page-header">
        <div>
          <p className="arena-eyebrow">DSA Arena · Dashboard</p>
          <h1>Arena Dashboard</h1>
          <p className="arena-muted">
            Live stage-wise progress, bookmarks ({bookmarkedCount}), and revision queue (
            {revisionCount}).
          </p>
        </div>
        <div className="arena-page-header__actions">
          <Link to="/arena/roadmap" className="primary-button">
            19-Stage Roadmap
          </Link>
          <Link to="/dashboard" className="secondary-button">
            External Sheet Tracker
          </Link>
        </div>
      </header>

      <div className="arena-notice" role="note">
        <strong>Browser progress active:</strong> Status, bookmarks, and revision flags are saved
        locally in this browser. Account sync, personal notes, and judge-verified submissions
        arrive in Phases 6–8.
      </div>

      <ArenaProgressOverview data={overview} />

      <div className="arena-dashboard-grid">
        <section className="arena-panel" aria-labelledby="arena-topic-progress-heading">
          <div className="arena-panel__row">
            <h2 id="arena-topic-progress-heading">19-Stage Completion</h2>
            <span className="arena-muted">{ARENA_TOPICS.length} stages</span>
          </div>

          <ul className="arena-topic-progress-list">
            {ARENA_TOPICS.map((topic) => {
              const total = topicCounts[topic.id] ?? 0
              const solved = solvedByTopic[topic.id] ?? 0
              const pct = total === 0 ? 0 : Math.round((solved / total) * 100)
              return (
                <li key={topic.id} className="arena-topic-progress-item">
                  <div className="arena-topic-progress-item__head">
                    <Link
                      to={`/arena/problems?topic=${topic.id}`}
                      className="arena-topic-progress-item__name"
                    >
                      {topic.stageNumber}. {topic.name}
                    </Link>
                    <span className="arena-mono arena-muted">
                      {solved} / {total}
                    </span>
                  </div>
                  <ProgressBar percent={pct} label={`${topic.name} completion`} />
                </li>
              )
            })}
          </ul>
        </section>

        <section className="arena-panel-stack">
          <div className="arena-panel">
            <h2>Quick Study Modes</h2>
            <ul className="arena-quick-links">
              <li>
                <Link to="/arena/problems?mode=placement" className="arena-quick-link">
                  <span>Placement Core Questions</span>
                  <span aria-hidden="true">→</span>
                </Link>
              </li>
              <li>
                <Link to="/arena/problems?mode=revision" className="arena-quick-link">
                  <span>Revision Queue ({revisionCount})</span>
                  <span aria-hidden="true">→</span>
                </Link>
              </li>
              <li>
                <Link to="/arena/problems?mode=bookmarks" className="arena-quick-link">
                  <span>Bookmarked ({bookmarkedCount})</span>
                  <span aria-hidden="true">→</span>
                </Link>
              </li>
              <li>
                <Link to="/arena/problems?difficulty=easy" className="arena-quick-link">
                  <span>Start with Easy Problems</span>
                  <span aria-hidden="true">→</span>
                </Link>
              </li>
            </ul>
          </div>

          <div className="arena-panel">
            <h2>Upcoming Platform Phases</h2>
            <ul className="arena-roadmap-list">
              <li>
                <strong>Phase 4 &amp; 5</strong>
                <span>Split-pane code editor (/arena/problems/:slug) with Java, C++, Python, JS</span>
              </li>
              <li>
                <strong>Phase 6 &amp; 7</strong>
                <span>Supabase account sync, attempt history, learning streaks &amp; heatmaps</span>
              </li>
              <li>
                <strong>Phase 8</strong>
                <span>Isolated online judge with hidden server-side test cases</span>
              </li>
            </ul>
          </div>
        </section>
      </div>
    </div>
  )
}

export default ArenaDashboardPage

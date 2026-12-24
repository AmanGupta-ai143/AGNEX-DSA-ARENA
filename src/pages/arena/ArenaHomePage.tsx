import { useMemo } from 'react'
import { Link } from 'react-router-dom'
import { computeProgressOverview } from '../../arena/filters.ts'
import { useArenaProgress } from '../../arena/progressStore.ts'
import { ARENA_QUESTION_BANK, pickDailyChallenge } from '../../arena/questions.ts'
import { ARENA_TOPICS } from '../../arena/topics.ts'
import ArenaDifficultyBadge from '../../components/arena/ArenaDifficultyBadge.tsx'
import ProgressBar from '../../components/ProgressBar.tsx'
import { useDocumentTitle } from '../../hooks/useDocumentTitle.ts'

function ArenaHomePage() {
  useDocumentTitle('DSA Arena | AGNEX')

  const { progress, statusMap } = useArenaProgress()

  const overview = useMemo(
    () => computeProgressOverview(ARENA_QUESTION_BANK, statusMap, false),
    [statusMap],
  )

  const daily = useMemo(
    () => pickDailyChallenge(ARENA_QUESTION_BANK, overview.solvedCount),
    [overview.solvedCount],
  )

  // Show only real recently-interacted unfinished questions (never mock items).
  const continueItems = useMemo(() => {
    return Object.entries(progress)
      .filter(([, rec]) => rec.status !== 'solved' && (rec.status === 'attempted' || rec.needsRevision || rec.bookmarked))
      .sort((a, b) => (b[1].updatedAt || '').localeCompare(a[1].updatedAt || ''))
      .slice(0, 4)
      .map(([id, rec]) => ({
        question: ARENA_QUESTION_BANK.find((q) => q.id === id),
        rec,
      }))
      .filter((entry): entry is { question: (typeof ARENA_QUESTION_BANK)[number]; rec: (typeof progress)[string] } => Boolean(entry.question))
  }, [progress])

  const topicStats = useMemo(() => {
    const stats = new Map<string, { total: number; solved: number; easy: number; medium: number; hard: number }>()
    for (const topic of ARENA_TOPICS) {
      stats.set(topic.id, { total: 0, solved: 0, easy: 0, medium: 0, hard: 0 })
    }
    for (const q of ARENA_QUESTION_BANK) {
      const bucket = stats.get(q.topicId)
      if (!bucket) continue
      bucket.total += 1
      bucket[q.difficulty] += 1
      if (statusMap[q.id] === 'solved') bucket.solved += 1
    }
    return stats
  }, [statusMap])

  const firstActionTarget = continueItems[0]?.question
    ? `/arena/problems/${continueItems[0].question.slug}`
    : '/arena/problems'

  return (
    <div className="ux-page">
      {/* A. Welcome Section */}
      <section className="ux-welcome">
        <div>
          <p className="ux-kicker">AGNEX DSA Arena</p>
          <h1>Think. Code. Conquer.</h1>
          <p className="ux-lead">
            A calm, structured workspace to learn DSA stage by stage, practice original problems,
            and prepare for technical interviews.
          </p>
        </div>
        <div className="ux-welcome__actions">
          <Link to={firstActionTarget} className="primary-button">
            Continue Learning
          </Link>
          <Link to="/arena/problems" className="secondary-button">
            Explore Problems
          </Link>
        </div>
      </section>

      {/* B. Quick Statistics (Real Data Only) */}
      <section className="ux-stats" aria-label="Quick statistics">
        <article className="ux-stat">
          <span className="ux-stat__label">Published Questions</span>
          <strong className="ux-stat__value">{overview.totalQuestions}</strong>
        </article>
        <article className="ux-stat">
          <span className="ux-stat__label">Solved (Manual)</span>
          <strong className="ux-stat__value arena-text--easy">{overview.solvedCount}</strong>
        </article>
        <article className="ux-stat">
          <span className="ux-stat__label">Attempted</span>
          <strong className="ux-stat__value arena-text--medium">{overview.attemptedCount}</strong>
        </article>
        <article className="ux-stat">
          <span className="ux-stat__label">Remaining</span>
          <strong className="ux-stat__value">{overview.notStartedCount}</strong>
        </article>
      </section>

      {/* C. Compact Daily Challenge + D. Continue Learning */}
      <div className="ux-two-col">
        {daily && (
          <section className="ux-card ux-daily" aria-label="Daily Challenge">
            <div className="ux-card__head">
              <span className="ux-kicker">Daily Challenge</span>
              <ArenaDifficultyBadge difficulty={daily.difficulty} />
            </div>
            <div className="ux-daily__body">
              <span className="arena-mono ux-muted-sm">{daily.id}</span>
              <h2>{daily.title}</h2>
              <p className="ux-muted">{daily.optimalApproach}</p>
            </div>
            <Link to={`/arena/problems/${daily.slug}`} className="ux-link-btn">
              Solve Challenge →
            </Link>
          </section>
        )}

        <section className="ux-card" aria-label="Continue Learning">
          <div className="ux-card__head">
            <h2>Continue Learning</h2>
            <Link to="/arena/problems?mode=revision" className="arena-text-link">
              Revision Queue →
            </Link>
          </div>

          {continueItems.length === 0 ? (
            <div className="ux-empty-inline">
              <p className="ux-muted">
                No unfinished questions yet. Open any problem and mark it Attempted, Bookmarked, or
                for Revision to see it here.
              </p>
              <Link to="/arena/roadmap" className="arena-text-link">
                Start from Stage 01 →
              </Link>
            </div>
          ) : (
            <ul className="ux-mini-list">
              {continueItems.map(({ question, rec }) => (
                <li key={question.id}>
                  <Link to={`/arena/problems/${question.slug}`} className="ux-mini-row">
                    <div>
                      <span className="arena-mono ux-muted-sm">{question.id}</span>
                      <p className="ux-mini-row__title">{question.title}</p>
                    </div>
                    <div className="ux-mini-row__meta">
                      <span className="ux-muted-sm">
                        {rec.status === 'attempted'
                          ? 'Attempted'
                          : rec.needsRevision
                            ? 'Revision'
                            : 'Saved'}
                      </span>
                      <ArenaDifficultyBadge difficulty={question.difficulty} />
                    </div>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>

      {/* E. Learning Roadmap (19 Compact Stage Cards) */}
      <section className="ux-section" aria-labelledby="ux-roadmap-heading">
        <div className="ux-section__head">
          <div>
            <h2 id="ux-roadmap-heading">Learning Roadmap</h2>
            <p className="ux-muted">19 ordered stages from Foundations to Advanced DSA.</p>
          </div>
          <Link to="/arena/roadmap" className="arena-text-link">
            Open grouped roadmap →
          </Link>
        </div>

        <ul className="ux-stage-grid">
          {ARENA_TOPICS.map((stage) => {
            const st = topicStats.get(stage.id) ?? { total: 0, solved: 0, easy: 0, medium: 0, hard: 0 }
            const pct = st.total === 0 ? 0 : Math.round((st.solved / st.total) * 100)
            return (
              <li key={stage.id}>
                <Link to={`/arena/problems?topic=${stage.id}`} className="ux-stage-tile">
                  <div className="ux-stage-tile__top">
                    <span className="arena-mono ux-muted-sm">Stage {stage.stageNumber}</span>
                    <span className="arena-mono ux-muted-sm">
                      {st.solved}/{st.total}
                    </span>
                  </div>
                  <h3>{stage.name}</h3>
                  <div className="ux-stage-tile__diff arena-mono">
                    <span className="arena-text--easy">{st.easy}E</span>
                    <span className="arena-text--medium">{st.medium}M</span>
                    <span className="arena-text--hard">{st.hard}H</span>
                  </div>
                  <ProgressBar percent={pct} label={`${stage.name} progress`} />
                </Link>
              </li>
            )
          })}
        </ul>
      </section>
    </div>
  )
}

export default ArenaHomePage

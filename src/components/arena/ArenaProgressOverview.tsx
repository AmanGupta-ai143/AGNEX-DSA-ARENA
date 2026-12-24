import type { ArenaProgressOverviewData } from '../../arena/types.ts'
import ProgressBar from '../ProgressBar.tsx'
import SampleDataBadge from '../SampleDataBadge.tsx'

interface ArenaProgressOverviewProps {
  data: ArenaProgressOverviewData
}

const DIFFICULTY_META = [
  { key: 'easy', label: 'Easy', barClass: 'arena-dist__fill--easy' },
  { key: 'medium', label: 'Medium', barClass: 'arena-dist__fill--medium' },
  { key: 'hard', label: 'Hard', barClass: 'arena-dist__fill--hard' },
] as const

/**
 * Progress overview layout showing overall completion, status counts, and
 * difficulty breakdown from real user progress state.
 */
function ArenaProgressOverview({ data }: ArenaProgressOverviewProps) {
  const { totalQuestions, solvedCount, attemptedCount, notStartedCount, completionPercent } = data

  return (
    <section className="arena-overview" aria-label="Progress overview">
      <div className="arena-overview__header">
        <div>
          <h2>Progress Overview</h2>
          <p className="arena-muted">
            {solvedCount} of {totalQuestions} published questions marked solved ({completionPercent}%)
          </p>
        </div>
        {data.isSampleData ? (
          <SampleDataBadge />
        ) : (
          <span className="arena-local-badge">Saved in browser · Account sync in Phase 6</span>
        )}
      </div>

      <div className="arena-stat-grid">
        <article className="arena-stat-card">
          <span className="arena-stat-card__label">Published Bank</span>
          <strong className="arena-stat-card__value">{totalQuestions}</strong>
          <span className="arena-stat-card__hint">Validated AGNEX problems</span>
        </article>
        <article className="arena-stat-card">
          <span className="arena-stat-card__label">Solved</span>
          <strong className="arena-stat-card__value arena-text--easy">{solvedCount}</strong>
          <span className="arena-stat-card__hint">Manual study marks</span>
        </article>
        <article className="arena-stat-card">
          <span className="arena-stat-card__label">Attempted</span>
          <strong className="arena-stat-card__value arena-text--medium">{attemptedCount}</strong>
          <span className="arena-stat-card__hint">In progress / revisit</span>
        </article>
        <article className="arena-stat-card">
          <span className="arena-stat-card__label">Not Started</span>
          <strong className="arena-stat-card__value">{notStartedCount}</strong>
          <span className="arena-stat-card__hint">Ready to learn</span>
        </article>
      </div>

      <div className="arena-overview__bars">
        <div className="arena-panel">
          <div className="arena-panel__row">
            <h3>Overall Completion</h3>
            <span className="arena-mono">{completionPercent}%</span>
          </div>
          <ProgressBar percent={completionPercent} label="Overall DSA Arena completion" />
          <p className="arena-panel__footnote">
            Manual progress is stored locally for now; Supabase account sync and judge-verified
            submissions arrive in Phases 6–8.
          </p>
        </div>

        <div className="arena-panel">
          <h3>Difficulty Breakdown</h3>
          <ul className="arena-dist">
            {DIFFICULTY_META.map(({ key, label, barClass }) => {
              const total = data.byDifficulty[key]
              const solved = data.solvedByDifficulty[key]
              const share = total === 0 ? 0 : Math.round((solved / total) * 100)
              return (
                <li key={key} className="arena-dist__item">
                  <div className="arena-dist__meta">
                    <span className={`arena-text--${key}`}>{label}</span>
                    <span className="arena-mono">
                      {solved} / {total}
                    </span>
                  </div>
                  <div className="arena-dist__track" aria-hidden="true">
                    <span className={`arena-dist__fill ${barClass}`} style={{ width: `${share}%` }} />
                  </div>
                </li>
              )
            })}
          </ul>
        </div>
      </div>
    </section>
  )
}

export default ArenaProgressOverview

import { Link } from 'react-router-dom'
import { useAuth } from '../../auth/useAuth.ts'
import { useDocumentTitle } from '../../hooks/useDocumentTitle.ts'
import {
  ARENA_DIFFICULTIES,
  DASHBOARD_CORE_TOPIC_IDS,
  TOTAL_PLANNED_QUESTIONS,
  getTopicById,
} from '../arenaData.ts'
import { PUBLIC_ARENA_QUESTIONS } from '../data/publicQuestions.ts'
import { getPublishedCountByDifficulty, getPublishedCountByTopic } from '../data/questionFilters.ts'
import ArenaDemoNotice from '../components/ArenaDemoNotice.tsx'

const WEEK_DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'] as const

function ArenaDashboardPage() {
  useDocumentTitle('DSA Arena Dashboard | AGNEX')
  const { user } = useAuth()
  const displayName = user?.email ? user.email.split('@')[0] : 'Coder'

  const coreTopics = DASHBOARD_CORE_TOPIC_IDS.map((id) => getTopicById(id)).filter(
    (topic) => topic !== undefined,
  )

  return (
    <div>
      <section className="arena-welcome" aria-label="Arena overview">
        <div>
          <h2>Welcome back, {displayName}</h2>
          <p>
            Your DSA Arena workspace is ready as a Phase 2 UI shell. Start exploring the 18 topic
            categories and 12-stage learning roadmap while verified original problems and saved
            tracking are built in upcoming phases.
          </p>
        </div>

        <div className="arena-kpi-row">
          <div className="arena-kpi">
            <p className="arena-kpi__label">Daily Goal</p>
            <p className="arena-kpi__value">—</p>
            <p className="arena-kpi__hint">Not configured</p>
          </div>
          <div className="arena-kpi">
            <p className="arena-kpi__label">Current Streak</p>
            <p className="arena-kpi__value">—</p>
            <p className="arena-kpi__hint">Awaiting judge sync</p>
          </div>
          <div className="arena-kpi">
            <p className="arena-kpi__label">Solved</p>
            <p className="arena-kpi__value">0</p>
            <p className="arena-kpi__hint">of {PUBLIC_ARENA_QUESTIONS.length} sample preview</p>
          </div>
        </div>
      </section>

      <section className="arena-section" aria-labelledby="arena-diff-heading">
        <div className="arena-section__head">
          <h2 id="arena-diff-heading">Progress Overview</h2>
          <Link to="/arena/difficulty" className="arena-section__link">
            View difficulty guide →
          </Link>
        </div>

        <div className="arena-grid arena-grid--stats">
          {ARENA_DIFFICULTIES.map((diff) => {
            const sampleCount = getPublishedCountByDifficulty(diff.id)
            return (
              <article className="arena-card" key={diff.id}>
                <div className="arena-stat-card__top">
                  <span className={`arena-pill arena-pill--${diff.id}`}>{diff.label}</span>
                  <span className="arena-kpi__hint">{sampleCount} sample</span>
                </div>
                <p className="arena-stat-card__value">0</p>
                <div className="arena-bar" aria-hidden="true">
                  <div className={`arena-bar__fill arena-bar__fill--${diff.id}`} style={{ width: '0%' }} />
                </div>
                <p>No solved records yet.</p>
              </article>
            )
          })}

          <article className="arena-card">
            <div className="arena-stat-card__top">
              <span className="arena-pill arena-pill--accent">Overall</span>
              <span className="arena-kpi__hint">{TOTAL_PLANNED_QUESTIONS} planned</span>
            </div>
            <p className="arena-stat-card__value">0%</p>
            <div className="arena-bar" aria-hidden="true">
              <div className="arena-bar__fill" style={{ width: '0%' }} />
            </div>
            <p>Demo shell — real progress activates in Phases 6–8.</p>
          </article>
        </div>
      </section>

      <section className="arena-section" aria-labelledby="arena-focus-heading">
        <div className="arena-section__head">
          <h2 id="arena-focus-heading">Practice Shortcuts</h2>
          <Link to="/arena/roadmap" className="arena-section__link">
            Open full roadmap →
          </Link>
        </div>

        <div className="arena-grid arena-grid--2">
          <article className="arena-card arena-card--interactive">
            <span className="arena-pill arena-pill--preview">Slot Preview</span>
            <h3>Continue Learning</h3>
            <p>
              Once you start solving verified problems, your next unfinished topic and question will
              appear here automatically.
            </p>
            <div className="arena-header__meta">
              <Link to="/arena/roadmap" className="arena-button">
                Browse Roadmap
              </Link>
            </div>
          </article>

          <article className="arena-card arena-card--interactive">
            <span className="arena-pill arena-pill--preview">Slot Preview</span>
            <h3>Daily Challenge</h3>
            <p>
              One curated, verified original problem each day will be featured here after Batch 1
              questions are published (Phase 5).
            </p>
            <div className="arena-header__meta">
              <Link to="/arena/questions" className="arena-button arena-button--quiet">
                View Question Bank
              </Link>
            </div>
          </article>

          <article className="arena-card arena-card--interactive">
            <h3>Recommended Questions</h3>
            <p>Personalized recommendations require saved attempts and topic accuracy (Phases 6–10).</p>
          </article>

          <article className="arena-card arena-card--interactive">
            <h3>Recently Attempted</h3>
            <p>No attempts recorded. Code execution is not enabled yet.</p>
          </article>
        </div>
      </section>

      <section className="arena-section" aria-labelledby="arena-topics-heading">
        <div className="arena-section__head">
          <h2 id="arena-topics-heading">Core Topic Progress</h2>
          <Link to="/arena/topics" className="arena-section__link">
            All 18 categories →
          </Link>
        </div>

        <div className="arena-grid">
          {coreTopics.map((topic) => {
            const sampleCount = getPublishedCountByTopic(topic.id)
            return (
              <Link
                to={`/arena/questions?topic=${topic.id}`}
                className="arena-card arena-card--interactive"
                key={topic.id}
              >
                <div className="arena-topic-card__head">
                  <span className="arena-topic-card__num">{topic.categoryNumber}</span>
                  <span className="arena-pill">{topic.plannedCount} planned</span>
                </div>
                <h3>{topic.name}</h3>
                <div className="arena-bar" aria-hidden="true">
                  <div className="arena-bar__fill" style={{ width: '0%' }} />
                </div>
                <div className="arena-topic-card__foot">
                  <span>{sampleCount} sample</span>
                  <span>0% complete</span>
                </div>
              </Link>
            )
          })}
        </div>
      </section>

      <section className="arena-section" aria-labelledby="arena-bottom-heading">
        <div className="arena-section__head">
          <h2 id="arena-bottom-heading">Activity & Reminders</h2>
          <Link to="/arena/analytics" className="arena-section__link">
            Open analytics →
          </Link>
        </div>

        <div className="arena-grid arena-grid--3">
          <article className="arena-card">
            <h3>Recent Submissions</h3>
            <p>No submissions yet. Submissions will only appear from a real isolated judge.</p>
            <Link to="/arena/submissions" className="arena-section__link">
              Submission history →
            </Link>
          </article>

          <article className="arena-card">
            <h3>Revision Reminders</h3>
            <p>Nothing flagged for revision. Bookmark and note workflows arrive in Phase 6.</p>
            <Link to="/arena/revision" className="arena-section__link">
              Open Revision Centre →
            </Link>
          </article>

          <article className="arena-card">
            <h3>Weekly Activity</h3>
            <div
              className="arena-chart-placeholder"
              role="img"
              aria-label="Weekly activity chart placeholder with no recorded activity yet"
            >
              {WEEK_DAYS.map((day) => (
                <div className="arena-chart-placeholder__col" key={day}>
                  <span className="arena-chart-placeholder__bar" />
                  <span className="arena-chart-placeholder__day">{day}</span>
                </div>
              ))}
            </div>
            <p>Chart populates once real student submissions are recorded.</p>
          </article>
        </div>

        <ArenaDemoNotice tag="Note" tone="info">
          Looking for your existing external sheet URL tracker? It remains intact under{' '}
          <Link to="/dashboard" className="arena-section__link">
            My Progress
          </Link>
          .
        </ArenaDemoNotice>
      </section>
    </div>
  )
}

export default ArenaDashboardPage

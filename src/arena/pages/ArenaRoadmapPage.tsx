import { Link } from 'react-router-dom'
import { useDocumentTitle } from '../../hooks/useDocumentTitle.ts'
import {
  ARENA_ROADMAP_STAGES,
  TOTAL_PLANNED_QUESTIONS,
  getStageQuestionCount,
  getTopicById,
} from '../arenaData.ts'

function ArenaRoadmapPage() {
  useDocumentTitle('Learning Roadmap | AGNEX DSA Arena')

  return (
    <section className="arena-section" aria-labelledby="arena-roadmap-heading">
      <div className="arena-section__head">
        <h2 id="arena-roadmap-heading">Learning Roadmap</h2>
        <span className="arena-pill">
          {ARENA_ROADMAP_STAGES.length} stages · {TOTAL_PLANNED_QUESTIONS} planned titles
        </span>
      </div>

      <ol className="arena-roadmap">
        {ARENA_ROADMAP_STAGES.map((stage) => {
          const planned = getStageQuestionCount(stage)
          const firstTopic = stage.topicIds[0]
          return (
            <li className="arena-stage-card" key={stage.stage}>
              <div className="arena-stage-card__badge" aria-hidden="true">
                {String(stage.stage).padStart(2, '0')}
              </div>

              <div>
                <h3>
                  Stage {stage.stage}: {stage.title}
                </h3>
                <p style={{ marginTop: 6, color: 'var(--muted)', fontSize: 14, lineHeight: 1.65 }}>
                  {stage.description}
                </p>

                <div className="arena-stage-card__meta">
                  <span className="arena-pill arena-pill--accent">{planned} planned</span>
                  <span className="arena-pill">0% complete</span>
                  {stage.topicIds.map((topicId) => {
                    const topic = getTopicById(topicId)
                    return (
                      <Link
                        key={topicId}
                        to={`/arena/questions?topic=${topicId}`}
                        className="arena-pill"
                      >
                        {topic?.name ?? topicId}
                      </Link>
                    )
                  })}
                </div>

                <p style={{ marginTop: 10, color: 'var(--muted)', fontSize: 12.5 }}>
                  <strong style={{ color: 'var(--text-soft)' }}>Prerequisites:</strong>{' '}
                  {stage.prerequisites.join(' · ')}
                </p>
              </div>

              <div className="arena-stage-card__actions">
                <div className="arena-bar" aria-hidden="true">
                  <div className="arena-bar__fill" style={{ width: '0%' }} />
                </div>
                <Link
                  to={`/arena/questions?topic=${firstTopic}`}
                  className="arena-button"
                >
                  Start Learning
                </Link>
              </div>
            </li>
          )
        })}
      </ol>
    </section>
  )
}

export default ArenaRoadmapPage

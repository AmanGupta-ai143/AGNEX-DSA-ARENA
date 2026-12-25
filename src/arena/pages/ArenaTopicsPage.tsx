import { Link } from 'react-router-dom'
import { useDocumentTitle } from '../../hooks/useDocumentTitle.ts'
import { ARENA_TOPICS, TOTAL_PLANNED_QUESTIONS } from '../arenaData.ts'
import { PUBLIC_ARENA_QUESTIONS } from '../data/publicQuestions.ts'
import { getPublishedCountByTopic } from '../data/questionFilters.ts'

function ArenaTopicsPage() {
  useDocumentTitle('Topic-wise Practice | AGNEX DSA Arena')

  return (
    <section className="arena-section" aria-labelledby="arena-topics-page-heading">
      <div className="arena-section__head">
        <h2 id="arena-topics-page-heading">Topic-wise Practice</h2>
        <span className="arena-pill">
          {ARENA_TOPICS.length} categories · {PUBLIC_ARENA_QUESTIONS.length} sample ·{' '}
          {TOTAL_PLANNED_QUESTIONS} planned
        </span>
      </div>

      <div className="arena-grid">
        {ARENA_TOPICS.map((topic) => {
          const sampleCount = getPublishedCountByTopic(topic.id)
          return (
            <article className="arena-card arena-card--interactive" key={topic.id}>
              <div className="arena-topic-card__head">
                <span className="arena-topic-card__num">CATEGORY {topic.categoryNumber}</span>
                <span className="arena-pill">{topic.levelRange}</span>
              </div>
              <h3>{topic.name}</h3>
              <p>{topic.description}</p>
              <div className="arena-bar" aria-hidden="true">
                <div className="arena-bar__fill" style={{ width: '0%' }} />
              </div>
              <div className="arena-topic-card__foot">
                <span>
                  {sampleCount} sample / {topic.plannedCount} planned
                </span>
                <Link to={`/arena/questions?topic=${topic.id}`} className="arena-section__link">
                  Open →
                </Link>
              </div>
            </article>
          )
        })}
      </div>
    </section>
  )
}

export default ArenaTopicsPage

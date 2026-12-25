import { Link } from 'react-router-dom'
import { useDocumentTitle } from '../../hooks/useDocumentTitle.ts'
import { ARENA_DIFFICULTIES } from '../arenaData.ts'
import { getPublishedCountByDifficulty } from '../data/questionFilters.ts'
import ArenaDemoNotice from '../components/ArenaDemoNotice.tsx'

function ArenaDifficultyPage() {
  useDocumentTitle('Difficulty-wise Practice | AGNEX DSA Arena')

  return (
    <section className="arena-section" aria-labelledby="arena-diff-page-heading">
      <div className="arena-section__head">
        <h2 id="arena-diff-page-heading">Difficulty-wise Practice</h2>
        <span className="arena-pill">Complexity-based classification</span>
      </div>

      <ArenaDemoNotice tag="Quality Rule" tone="info">
        Questions are classified by actual algorithmic complexity and prerequisite depth rather
        than title keywords. Sample preview counts reflect the Phase 3 public set; full Batch 1
        verification arrives in Phase 5.
      </ArenaDemoNotice>

      <div className="arena-grid arena-grid--3" style={{ marginTop: 18 }}>
        {ARENA_DIFFICULTIES.map((diff) => {
          const sampleCount = getPublishedCountByDifficulty(diff.id)
          return (
            <article className="arena-card arena-card--interactive" key={diff.id}>
              <div className="arena-stat-card__top">
                <span className={`arena-pill arena-pill--${diff.id}`}>{diff.label}</span>
                <span className="arena-kpi__hint">{sampleCount} sample · 0 solved</span>
              </div>
              <h3>{diff.label} Track</h3>
              <p>{diff.summary}</p>
              <div className="arena-bar" aria-hidden="true">
                <div
                  className={`arena-bar__fill arena-bar__fill--${diff.id}`}
                  style={{ width: '0%' }}
                />
              </div>
              <ul className="arena-list-clean">
                {diff.focusAreas.map((area) => (
                  <li key={area}>{area}</li>
                ))}
              </ul>
              <div className="arena-topic-card__foot">
                <span>0% complete</span>
                <Link
                  to={`/arena/questions?difficulty=${diff.id}`}
                  className="arena-section__link"
                >
                  Browse {diff.label} →
                </Link>
              </div>
            </article>
          )
        })}
      </div>
    </section>
  )
}

export default ArenaDifficultyPage

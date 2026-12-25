import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useDocumentTitle } from '../../hooks/useDocumentTitle.ts'
import { ARENA_DIFFICULTIES, ARENA_TOPICS } from '../arenaData.ts'
import type { ArenaDifficulty } from '../types.ts'

function ArenaBookmarksPage() {
  useDocumentTitle('Bookmarked Questions | AGNEX DSA Arena')
  const [topicId, setTopicId] = useState('all')
  const [difficulty, setDifficulty] = useState<ArenaDifficulty | 'all'>('all')

  return (
    <section className="arena-section" aria-labelledby="arena-bookmarks-heading">
      <div className="arena-section__head">
        <h2 id="arena-bookmarks-heading">Bookmarked Questions</h2>
        <span className="arena-pill">0 saved</span>
      </div>

      <div className="arena-filters">
        <div className="arena-filters__row">
          <label className="arena-field">
            Topic
            <select
              className="arena-select"
              value={topicId}
              onChange={(e) => setTopicId(e.target.value)}
            >
              <option value="all">All topics</option>
              {ARENA_TOPICS.map((topic) => (
                <option key={topic.id} value={topic.id}>
                  {topic.name}
                </option>
              ))}
            </select>
          </label>

          <label className="arena-field">
            Difficulty
            <select
              className="arena-select"
              value={difficulty}
              onChange={(e) => setDifficulty(e.target.value as ArenaDifficulty | 'all')}
            >
              <option value="all">All difficulties</option>
              {ARENA_DIFFICULTIES.map((diff) => (
                <option key={diff.id} value={diff.id}>
                  {diff.label}
                </option>
              ))}
            </select>
          </label>
        </div>
      </div>

      <div className="arena-empty" style={{ marginTop: 18 }}>
        <h3>No bookmarked questions yet</h3>
        <p>
          Bookmarking will be saved per authenticated student using dedicated RLS-protected Arena
          tables in Phases 6–7 (with a clearly labelled guest preview option). Nothing is stored in
          this Phase 2 shell.
        </p>
        <div className="arena-empty__actions">
          <Link to="/arena/topics" className="arena-button">
            Browse Topics
          </Link>
          <Link to="/arena/roadmap" className="arena-button arena-button--quiet">
            Open Roadmap
          </Link>
        </div>
      </div>
    </section>
  )
}

export default ArenaBookmarksPage

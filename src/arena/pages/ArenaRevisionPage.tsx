import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useDocumentTitle } from '../../hooks/useDocumentTitle.ts'
import { ARENA_DIFFICULTIES, ARENA_TOPICS } from '../arenaData.ts'
import type { ArenaDifficulty } from '../types.ts'

type RevisionTab = 'revision' | 'bookmarked' | 'notes' | 'unsolved'

const REVISION_TABS: readonly { id: RevisionTab; label: string; description: string }[] = [
  {
    id: 'revision',
    label: 'Needs Revision',
    description: 'Questions you explicitly flag to revisit before interviews and assessments.',
  },
  {
    id: 'bookmarked',
    label: 'Bookmarked',
    description: 'Saved problems kept handy for quick spaced-repetition practice.',
  },
  {
    id: 'notes',
    label: 'Personal Notes',
    description: 'Private takeaways, edge cases, and complexity reminders per problem.',
  },
  {
    id: 'unsolved',
    label: 'Unsolved Attempts',
    description: 'Previously attempted problems that have not yet reached an accepted verdict.',
  },
]

function ArenaRevisionPage() {
  useDocumentTitle('Revision Centre | AGNEX DSA Arena')
  const [activeTab, setActiveTab] = useState<RevisionTab>('revision')
  const [topicId, setTopicId] = useState('all')
  const [difficulty, setDifficulty] = useState<ArenaDifficulty | 'all'>('all')

  const currentTab = REVISION_TABS.find((t) => t.id === activeTab) ?? REVISION_TABS[0]

  return (
    <section className="arena-section" aria-labelledby="arena-revision-heading">
      <div className="arena-section__head">
        <h2 id="arena-revision-heading">Revision Centre</h2>
        <span className="arena-pill">0 items queued</span>
      </div>

      <div className="arena-chip-row" role="tablist" aria-label="Revision views">
        {REVISION_TABS.map((tab) => (
          <button
            key={tab.id}
            type="button"
            role="tab"
            className="arena-chip"
            aria-selected={activeTab === tab.id}
            onClick={() => setActiveTab(tab.id)}
          >
            {tab.label}
          </button>
        ))}
      </div>

      <div className="arena-filters" style={{ marginTop: 14 }}>
        <div className="arena-filters__row">
          <label className="arena-field">
            Topic
            <select
              className="arena-select"
              value={topicId}
              onChange={(e) => setTopicId(e.target.value)}
            >
              <option value="all">All 18 topics</option>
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
        <h3>{currentTab.label} — Empty</h3>
        <p>
          {currentTab.description} Interactive revision tagging, private notes, and persistence will
          be enabled in Phases 6–7 with Row Level Security.
        </p>
        <div className="arena-empty__actions">
          <Link to="/arena/roadmap" className="arena-button">
            Open Learning Roadmap
          </Link>
          <Link to="/arena/topics" className="arena-button arena-button--quiet">
            Explore Topics
          </Link>
        </div>
      </div>
    </section>
  )
}

export default ArenaRevisionPage

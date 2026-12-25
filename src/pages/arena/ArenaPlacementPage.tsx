import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { useArenaProgress } from '../../arena/progressStore.ts'
import { ARENA_QUESTION_BANK } from '../../arena/questions.ts'
import { ARENA_PATTERN_TRACKS, ARENA_TOPICS } from '../../arena/topics.ts'
import type { ArenaDifficultyFilter } from '../../arena/types.ts'
import ArenaQuestionList from '../../components/arena/ArenaQuestionList.tsx'
import ChipGroup from '../../components/ChipGroup.tsx'
import { useDocumentTitle } from '../../hooks/useDocumentTitle.ts'

const DIFFICULTY_OPTIONS = [
  { id: 'all', label: 'All' },
  { id: 'easy', label: 'Easy' },
  { id: 'medium', label: 'Medium' },
  { id: 'hard', label: 'Hard' },
] as const satisfies readonly { id: ArenaDifficultyFilter; label: string }[]

function ArenaPlacementPage() {
  useDocumentTitle('Placement Preparation | AGNEX DSA Arena')
  const { progress, statusMap, cycleStatus, toggleBookmark, toggleRevision } = useArenaProgress()
  const [difficulty, setDifficulty] = useState<ArenaDifficultyFilter>('all')

  const placementQuestions = useMemo(() => {
    return ARENA_QUESTION_BANK.filter((q) => {
      const isCore =
        q.placementTags.includes('Important for Placements') ||
        q.placementTags.includes('Frequently Asked in Interviews')
      if (!isCore) return false
      if (difficulty !== 'all' && q.difficulty !== difficulty) return false
      return true
    })
  }, [difficulty])

  const placementTopics = useMemo(
    () => ARENA_TOPICS.filter((stage) => stage.placementCore),
    [],
  )

  return (
    <div className="ux-page">
      <header className="ux-page-head">
        <div>
          <h1>Placement Preparation</h1>
          <p className="ux-muted">
            Focus on core DSA concepts and interview problem-solving patterns. Tags are purely
            topic- and pattern-based—no unsupported company claims are made.
          </p>
        </div>
        <span className="ux-count-pill arena-mono">
          {placementQuestions.length} core questions
        </span>
      </header>

      {/* Core Pattern Tracks */}
      <section className="ux-section" aria-labelledby="placement-patterns-heading">
        <div className="ux-section__head">
          <div>
            <h2 id="placement-patterns-heading">Essential Problem-Solving Patterns</h2>
            <p className="ux-muted">Progress along connected techniques rather than random lists.</p>
          </div>
        </div>

        <div className="ux-two-col">
          {ARENA_PATTERN_TRACKS.map((track) => (
            <article key={track.id} className="ux-card">
              <h3>{track.title}</h3>
              <p className="ux-muted-sm">{track.description}</p>
              <div className="ux-pattern-row">
                {track.sequence.map((item, idx) => (
                  <span key={item} className="ux-pattern-item">
                    {idx > 0 && <span className="ux-muted-sm">→</span>}
                    <span className="ux-tag">{item}</span>
                  </span>
                ))}
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* Topic-wise Quick Links */}
      <section className="ux-section" aria-labelledby="placement-topics-heading">
        <h2 id="placement-topics-heading">Topic-Wise Preparation</h2>
        <div className="ux-chip-links">
          {placementTopics.map((topic) => (
            <Link
              key={topic.id}
              to={`/arena/problems?topic=${topic.id}&mode=placement`}
              className="ux-topic-pill"
            >
              <span className="arena-mono ux-muted-sm">{topic.stageNumber}</span>
              <span>{topic.name}</span>
            </Link>
          ))}
        </div>
      </section>

      {/* Interview-Focused Question Table */}
      <section className="ux-section" aria-labelledby="placement-list-heading">
        <div className="ux-section__head">
          <div>
            <h2 id="placement-list-heading">Interview-Focused Questions</h2>
            <p className="ux-muted">
              Showing {Math.min(15, placementQuestions.length)} of {placementQuestions.length}{' '}
              placement-core questions.
            </p>
          </div>
          <div className="ux-inline-controls">
            <ChipGroup
              label="Filter placement questions by difficulty"
              options={DIFFICULTY_OPTIONS}
              activeId={difficulty}
              onChange={setDifficulty}
            />
          </div>
        </div>

        <ArenaQuestionList
          questions={placementQuestions.slice(0, 15)}
          statusMap={statusMap}
          progressMap={progress}
          onCycleStatus={cycleStatus}
          onToggleBookmark={toggleBookmark}
          onToggleRevision={toggleRevision}
        />

        <div className="ux-section__foot">
          <Link to="/arena/problems?mode=placement" className="secondary-button">
            View all {placementQuestions.length} placement questions →
          </Link>
        </div>
      </section>
    </div>
  )
}

export default ArenaPlacementPage

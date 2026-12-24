import { useMemo } from 'react'
import { Link } from 'react-router-dom'
import { useArenaProgress } from '../../arena/progressStore.ts'
import { ARENA_QUESTION_BANK } from '../../arena/questions.ts'
import { ARENA_TOPICS, TOTAL_ROADMAP_TARGET } from '../../arena/topics.ts'
import type { ArenaDifficulty } from '../../arena/types.ts'
import ProgressBar from '../../components/ProgressBar.tsx'
import { useDocumentTitle } from '../../hooks/useDocumentTitle.ts'

interface RoadmapLevel {
  id: string
  label: string
  title: string
  subtitle: string
  stageIds: readonly string[]
  defaultOpen: boolean
}

const ROADMAP_LEVELS: readonly RoadmapLevel[] = [
  {
    id: 'level-1',
    label: 'LEVEL 1',
    title: 'Foundations',
    subtitle: 'Programming Fundamentals, Complexity Analysis, and Basic Mathematics.',
    stageIds: ['fundamentals', 'complexity', 'mathematics'],
    defaultOpen: true,
  },
  {
    id: 'level-2',
    label: 'LEVEL 2',
    title: 'Core DSA',
    subtitle: 'Arrays, Strings, Hashing, Searching, and Sorting.',
    stageIds: ['arrays', 'strings', 'hashing', 'searching', 'sorting'],
    defaultOpen: true,
  },
  {
    id: 'level-3',
    label: 'LEVEL 3',
    title: 'Problem-Solving Patterns',
    subtitle: 'Two Pointers, Sliding Window, Recursion & Backtracking.',
    stageIds: ['two-pointers', 'sliding-window', 'recursion-backtracking'],
    defaultOpen: false,
  },
  {
    id: 'level-4',
    label: 'LEVEL 4',
    title: 'Data Structures',
    subtitle: 'Linked Lists, Stacks & Queues, Trees & BST, and Heaps.',
    stageIds: ['linked-lists', 'stacks-queues', 'trees', 'heaps'],
    defaultOpen: false,
  },
  {
    id: 'level-5',
    label: 'LEVEL 5',
    title: 'Advanced DSA',
    subtitle: 'Greedy Algorithms, Graphs, Dynamic Programming, Tries & Bit Manipulation.',
    stageIds: ['greedy', 'graphs', 'dynamic-programming', 'tries-bits'],
    defaultOpen: false,
  },
] as const

function ArenaRoadmapPage() {
  useDocumentTitle('DSA Roadmap | AGNEX')
  const { statusMap } = useArenaProgress()

  const stageStats = useMemo(() => {
    const map = new Map<
      string,
      { total: number; solved: number; easy: number; medium: number; hard: number }
    >()
    for (const stage of ARENA_TOPICS) {
      map.set(stage.id, { total: 0, solved: 0, easy: 0, medium: 0, hard: 0 })
    }
    for (const q of ARENA_QUESTION_BANK) {
      const bucket = map.get(q.topicId)
      if (!bucket) continue
      bucket.total += 1
      bucket[q.difficulty as ArenaDifficulty] += 1
      if (statusMap[q.id] === 'solved') bucket.solved += 1
    }
    return map
  }, [statusMap])

  return (
    <div className="ux-page">
      <header className="ux-page-head">
        <div>
          <h1>DSA Roadmap</h1>
          <p className="ux-muted">
            {ARENA_TOPICS.length} structured stages grouped into 5 calm learning levels. Currently{' '}
            {ARENA_QUESTION_BANK.length} published original problems toward the{' '}
            {TOTAL_ROADMAP_TARGET}-question blueprint.
          </p>
        </div>
        <Link to="/arena/placement" className="secondary-button">
          Placement Prep
        </Link>
      </header>

      <div id="levels" className="ux-levels">
        {ROADMAP_LEVELS.map((level) => {
          const stages = level.stageIds
            .map((id) => ARENA_TOPICS.find((s) => s.id === id))
            .filter((s): s is (typeof ARENA_TOPICS)[number] => Boolean(s))

          const levelTotal = stages.reduce((sum, s) => sum + (stageStats.get(s.id)?.total ?? 0), 0)
          const levelSolved = stages.reduce((sum, s) => sum + (stageStats.get(s.id)?.solved ?? 0), 0)
          const levelPct = levelTotal === 0 ? 0 : Math.round((levelSolved / levelTotal) * 100)

          return (
            <details key={level.id} className="ux-level" open={level.defaultOpen}>
              <summary className="ux-level__summary">
                <div className="ux-level__title">
                  <span className="arena-mono ux-level__badge">{level.label}</span>
                  <div>
                    <h2>{level.title}</h2>
                    <p className="ux-muted-sm">{level.subtitle}</p>
                  </div>
                </div>
                <div className="ux-level__progress">
                  <span className="arena-mono ux-muted-sm">
                    {levelSolved} / {levelTotal} solved
                  </span>
                  <div className="ux-level__bar">
                    <ProgressBar percent={levelPct} label={`${level.title} progress`} />
                  </div>
                </div>
              </summary>

              <ul className="ux-level__stages">
                {stages.map((stage) => {
                  const st = stageStats.get(stage.id) ?? {
                    total: 0,
                    solved: 0,
                    easy: 0,
                    medium: 0,
                    hard: 0,
                  }
                  const pct = st.total === 0 ? 0 : Math.round((st.solved / st.total) * 100)
                  return (
                    <li key={stage.id} className="ux-stage-row">
                      <div className="ux-stage-row__info">
                        <span className="arena-mono ux-stage-row__num">{stage.stageNumber}</span>
                        <div>
                          <Link to={`/arena/problems?topic=${stage.id}`} className="ux-problem-link">
                            {stage.name}
                          </Link>
                          <p className="ux-muted-sm">{stage.shortDescription}</p>
                        </div>
                      </div>

                      <div className="ux-stage-row__meta">
                        <div className="ux-stage-tile__diff arena-mono">
                          <span className="arena-text--easy">{st.easy}E</span>
                          <span className="arena-text--medium">{st.medium}M</span>
                          <span className="arena-text--hard">{st.hard}H</span>
                        </div>
                        <span className="arena-mono ux-muted-sm">
                          {st.solved}/{st.total}
                        </span>
                        <div className="ux-stage-row__bar">
                          <ProgressBar percent={pct} label={`${stage.name} progress`} />
                        </div>
                        <Link to={`/arena/problems?topic=${stage.id}`} className="ux-solve-link">
                          Open
                        </Link>
                      </div>
                    </li>
                  )
                })}
              </ul>
            </details>
          )
        })}
      </div>
    </div>
  )
}

export default ArenaRoadmapPage

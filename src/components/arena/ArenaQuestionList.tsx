import { Link } from 'react-router-dom'
import { findArenaTopic } from '../../arena/topics.ts'
import type {
  ArenaProgressMap,
  ArenaPublicQuestion,
  ArenaQuestionStatus,
} from '../../arena/types.ts'
import ArenaDifficultyBadge from './ArenaDifficultyBadge.tsx'
import ArenaIcon from './ArenaIcon.tsx'

const STATUS_LABELS: Record<ArenaQuestionStatus, string> = {
  not_started: 'Not started',
  attempted: 'Attempted',
  solved: 'Solved',
}

interface ArenaQuestionListProps {
  questions: readonly ArenaPublicQuestion[]
  statusMap: Readonly<Record<string, ArenaQuestionStatus>>
  progressMap?: ArenaProgressMap
  onCycleStatus?: (questionId: string) => void
  onToggleBookmark?: (questionId: string) => void
  onToggleRevision?: (questionId: string) => void
}

/**
 * Clean, spacious LeetCode-style question table.
 * Displays at most 2 key tags per row with a `+N` tooltip for the rest,
 * and converts gracefully into stacked cards on mobile (<= 767px).
 */
function ArenaQuestionList({
  questions,
  statusMap,
  progressMap = {},
  onCycleStatus,
  onToggleBookmark,
  onToggleRevision,
}: ArenaQuestionListProps) {
  return (
    <div className="ux-table-wrap" role="region" aria-label="Problem list">
      <div className="ux-table-head" aria-hidden="true">
        <span>Status</span>
        <span>ID</span>
        <span>Problem</span>
        <span>Topic</span>
        <span>Difficulty</span>
        <span>Tags</span>
        <span className="ux-col-action">Action</span>
      </div>

      <ul className="ux-table-body">
        {questions.map((question) => {
          const topic = findArenaTopic(question.topicId)
          const status = statusMap[question.id] ?? 'not_started'
          const rec = progressMap[question.id]
          const isBookmarked = Boolean(rec?.bookmarked)
          const needsRevision = Boolean(rec?.needsRevision)

          const allTags = [...question.placementTags, ...question.patternTags]
          const visibleTags = allTags.slice(0, 2)
          const extraTags = allTags.slice(2)

          return (
            <li key={question.id} className="ux-table-row">
              <div className="ux-cell-status">
                {onCycleStatus ? (
                  <button
                    type="button"
                    className={`ux-status-icon ux-status--${status}`}
                    aria-label={`${question.title}: ${STATUS_LABELS[status]}. Click to change status.`}
                    title={`${STATUS_LABELS[status]} (click to cycle)`}
                    onClick={() => onCycleStatus(question.id)}
                  >
                    <ArenaIcon
                      name={
                        status === 'solved'
                          ? 'check'
                          : status === 'attempted'
                            ? 'clock'
                            : 'circle'
                      }
                      size={17}
                    />
                  </button>
                ) : (
                  <span className={`ux-status-icon ux-status--${status}`} title={STATUS_LABELS[status]}>
                    <ArenaIcon
                      name={
                        status === 'solved'
                          ? 'check'
                          : status === 'attempted'
                            ? 'clock'
                            : 'circle'
                      }
                      size={17}
                    />
                  </span>
                )}
              </div>

              <div className="ux-cell-id arena-mono">{question.id}</div>

              <div className="ux-cell-title">
                <Link to={`/arena/problems/${question.slug}`} className="ux-problem-link">
                  {question.title}
                </Link>
              </div>

              <div className="ux-cell-topic">{topic?.name ?? question.topicId}</div>

              <div className="ux-cell-diff">
                <ArenaDifficultyBadge difficulty={question.difficulty} />
              </div>

              <div className="ux-cell-tags">
                {visibleTags.map((tag) => (
                  <span key={tag} className="ux-tag">
                    {tag}
                  </span>
                ))}
                {extraTags.length > 0 && (
                  <span className="ux-tag ux-tag--more" title={extraTags.join(', ')}>
                    +{extraTags.length}
                  </span>
                )}
              </div>

              <div className="ux-cell-action">
                {onToggleBookmark && (
                  <button
                    type="button"
                    className={`ux-icon-action${isBookmarked ? ' is-bookmarked' : ''}`}
                    aria-pressed={isBookmarked}
                    aria-label={`Bookmark ${question.title}`}
                    title={isBookmarked ? 'Remove bookmark' : 'Bookmark'}
                    onClick={() => onToggleBookmark(question.id)}
                  >
                    <ArenaIcon name="bookmark" size={15} />
                  </button>
                )}
                {onToggleRevision && (
                  <button
                    type="button"
                    className={`ux-icon-action${needsRevision ? ' is-revision' : ''}`}
                    aria-pressed={needsRevision}
                    aria-label={`Mark ${question.title} for revision`}
                    title={needsRevision ? 'Remove from revision' : 'Mark for revision'}
                    onClick={() => onToggleRevision(question.id)}
                  >
                    <ArenaIcon name="revision" size={15} />
                  </button>
                )}
                <Link to={`/arena/problems/${question.slug}`} className="ux-solve-link">
                  Solve
                </Link>
              </div>
            </li>
          )
        })}
      </ul>
    </div>
  )
}

export default ArenaQuestionList

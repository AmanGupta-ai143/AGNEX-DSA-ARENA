import { useMemo, useState } from 'react'
import { useDocumentTitle } from '../hooks/useDocumentTitle.ts'
import { Link, useLocation, useParams } from 'react-router-dom'
import ChipGroup from '../components/ChipGroup.tsx'
import DifficultyBreakdown from '../components/DifficultyBreakdown.tsx'
import EmptyState from '../components/EmptyState.tsx'
import ProgressBar from '../components/ProgressBar.tsx'
import QuestionRow from '../components/QuestionRow.tsx'
import SampleDataBadge from '../components/SampleDataBadge.tsx'
import { getTopicQuestions } from '../data/questions.ts'
import { findSheetById } from '../data/sheets.ts'
import { useAuth } from '../auth/useAuth.ts'
import { useProgress } from '../progress/useProgress.ts'
import type {
  DifficultyFilterId,
  QuestionFilters,
  StatusFilterId,
} from '../types/sheet.ts'
import { DEFAULT_QUESTION_FILTERS, filterQuestions } from '../utils/questionFilters.ts'
import { getCompletionPercent } from '../utils/sheetStats.ts'

const DIFFICULTY_OPTIONS = [
  { id: 'all', label: 'All levels' },
  { id: 'easy', label: 'Easy' },
  { id: 'medium', label: 'Medium' },
  { id: 'hard', label: 'Hard' },
] as const satisfies readonly { id: DifficultyFilterId; label: string }[]

const STATUS_OPTIONS = [
  { id: 'all', label: 'All' },
  { id: 'pending', label: 'Pending' },
  { id: 'completed', label: 'Completed' },
] as const satisfies readonly { id: StatusFilterId; label: string }[]

function TopicPage() {
  const { sheetId, topicId } = useParams()
  const sheet = findSheetById(sheetId)
  const topic = sheet?.topics.find((candidate) => candidate.id === topicId)
  useDocumentTitle(topic && sheet ? `${topic.name}, ${sheet.name} | AGNEX` : 'Topic not found | AGNEX')

  const { isConfigured } = useAuth()
  const location = useLocation()
  const { source, error, completedIds, bookmarkedIds, toggleCompleted, toggleBookmarked } =
    useProgress()
  const [filters, setFilters] = useState<QuestionFilters>(DEFAULT_QUESTION_FILTERS)

  const questions = useMemo(
    () => (sheet && topic ? getTopicQuestions(sheet.id, topic) : []),
    [sheet, topic],
  )

  if (!sheet || !topic) {
    return (
      <div className="page">
        <EmptyState
          title="Topic not found"
          message="This topic does not exist or the link is incorrect."
        >
          <Link to={sheet ? `/sheets/${sheet.id}` : '/sheets'} className="primary-button">
            {sheet ? `Back to ${sheet.name}` : 'Back to all sheets'}
          </Link>
        </EmptyState>
      </div>
    )
  }

  const visibleQuestions = filterQuestions(questions, filters, completedIds, bookmarkedIds)
  const completedCount = questions.filter((q) => completedIds.has(q.id)).length
  const percent = getCompletionPercent(completedCount, questions.length)
  const hasActiveFilters =
    filters.difficulty !== 'all' || filters.status !== 'all' || filters.bookmarkedOnly

  return (
    <div className="page topic-page">
      <Link to={`/sheets/${sheet.id}`} className="back-link">
        ← Back to {sheet.name}
      </Link>

      <header className="page-header">
        <SampleDataBadge />
        <h1>{topic.name}</h1>
        <p className="page-intro">
          {questions.length} questions from {sheet.name}.
        </p>
        <p className="sample-notice" role="note">
          {source === 'account' ? (
            'Sample questions for design purposes. Your checkmarks and bookmarks are saved to your account.'
          ) : (
            <>
              Sample questions for design purposes. Your checkmarks and
              bookmarks reset when you refresh the page.
              {isConfigured && (
                <>
                  {' '}
                  <Link to={`/login?next=${encodeURIComponent(location.pathname)}`}>
                    Log in
                  </Link>{' '}
                  to save them.
                </>
              )}
            </>
          )}
        </p>
        {error && (
          <p className="form-error" role="alert">
            {error}
          </p>
        )}
      </header>

      <section className="topic-summary" aria-label="Topic summary">
        <div className="detail-panel">
          <h2>Difficulty distribution</h2>
          <DifficultyBreakdown counts={topic.difficulty} />
        </div>
        <div className="detail-panel">
          <h2>
            {source === 'account' ? 'Completed' : 'Completed this session'}: {completedCount} of {questions.length} ({percent}%)
          </h2>
          <ProgressBar percent={percent} label={`${topic.name} progress`} />
        </div>
      </section>

      <section className="question-controls" aria-label="Filter questions">
        <ChipGroup
          label="Filter by difficulty"
          options={DIFFICULTY_OPTIONS}
          activeId={filters.difficulty}
          onChange={(difficulty) => setFilters({ ...filters, difficulty })}
        />
        <ChipGroup
          label="Filter by status"
          options={STATUS_OPTIONS}
          activeId={filters.status}
          onChange={(status) => setFilters({ ...filters, status })}
        />
        <button
          type="button"
          className="filter-chip"
          aria-pressed={filters.bookmarkedOnly}
          onClick={() =>
            setFilters({ ...filters, bookmarkedOnly: !filters.bookmarkedOnly })
          }
        >
          Bookmarked only
        </button>
      </section>

      <p className="results-count" role="status" aria-live="polite">
        {visibleQuestions.length === 1
          ? 'Showing 1 question'
          : `Showing ${visibleQuestions.length} questions`}
      </p>

      {visibleQuestions.length > 0 ? (
        <ul className="question-list">
          {visibleQuestions.map((question) => (
            <QuestionRow
              key={question.id}
              question={question}
              isCompleted={completedIds.has(question.id)}
              isBookmarked={bookmarkedIds.has(question.id)}
              onToggleCompleted={toggleCompleted}
              onToggleBookmark={toggleBookmarked}
            />
          ))}
        </ul>
      ) : (
        <EmptyState
          title="No questions match these filters"
          message={
            hasActiveFilters
              ? 'Try a different combination, or reset the filters to see every question.'
              : 'This topic has no questions yet.'
          }
        >
          {hasActiveFilters && (
            <button
              type="button"
              className="secondary-button"
              onClick={() => setFilters(DEFAULT_QUESTION_FILTERS)}
            >
              Reset filters
            </button>
          )}
        </EmptyState>
      )}
    </div>
  )
}

export default TopicPage

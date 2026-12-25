import { useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import {
  DEFAULT_ARENA_FILTERS,
  filterArenaQuestions,
  paginateArenaQuestions,
} from '../../arena/filters.ts'
import { useArenaProgress } from '../../arena/progressStore.ts'
import { ARENA_QUESTION_BANK } from '../../arena/questions.ts'
import { ARENA_TOPICS, findArenaTopic } from '../../arena/topics.ts'
import type {
  ArenaDifficultyFilter,
  ArenaQuestionFilters,
  ArenaSortBy,
  ArenaStatusFilter,
  ArenaViewMode,
} from '../../arena/types.ts'
import ArenaQuestionList from '../../components/arena/ArenaQuestionList.tsx'
import ArenaSearchFilters from '../../components/arena/ArenaSearchFilters.tsx'
import EmptyState from '../../components/EmptyState.tsx'
import { useDocumentTitle } from '../../hooks/useDocumentTitle.ts'

const PAGE_SIZE = 15
const VALID_DIFFICULTIES = new Set<ArenaDifficultyFilter>(['all', 'easy', 'medium', 'hard'])
const VALID_STATUSES = new Set<ArenaStatusFilter>(['all', 'not_started', 'attempted', 'solved'])
const VALID_SORTS = new Set<ArenaSortBy>(['stage', 'id', 'title', 'difficulty'])
const VALID_MODES = new Set<ArenaViewMode>(['all', 'placement', 'bookmarks', 'revision'])
const VALID_TOPICS = new Set<string>(['all', ...ARENA_TOPICS.map((t) => t.id)])

function readFiltersFromParams(params: URLSearchParams): ArenaQuestionFilters {
  const topicParam = params.get('topic') ?? 'all'
  const difficultyParam = (params.get('difficulty') ?? 'all') as ArenaDifficultyFilter
  const statusParam = (params.get('status') ?? 'all') as ArenaStatusFilter
  const modeParam = (params.get('mode') ?? 'all') as ArenaViewMode
  const sortParam = (params.get('sort') ?? 'stage') as ArenaSortBy

  return {
    query: params.get('q') ?? '',
    topicId: VALID_TOPICS.has(topicParam) ? topicParam : 'all',
    difficulty: VALID_DIFFICULTIES.has(difficultyParam) ? difficultyParam : 'all',
    status: VALID_STATUSES.has(statusParam) ? statusParam : 'all',
    tag: params.get('tag') ?? 'all',
    mode: VALID_MODES.has(modeParam) ? modeParam : 'all',
    sortBy: VALID_SORTS.has(sortParam) ? sortParam : 'stage',
  }
}

function writeFiltersToParams(filters: ArenaQuestionFilters): URLSearchParams {
  const next = new URLSearchParams()
  if (filters.query.trim() !== '') next.set('q', filters.query)
  if (filters.topicId !== 'all') next.set('topic', filters.topicId)
  if (filters.difficulty !== 'all') next.set('difficulty', filters.difficulty)
  if (filters.status !== 'all') next.set('status', filters.status)
  if (filters.tag !== 'all') next.set('tag', filters.tag)
  if (filters.mode !== 'all') next.set('mode', filters.mode)
  if (filters.sortBy !== 'stage') next.set('sort', filters.sortBy)
  return next
}

function ArenaProblemsPage() {
  useDocumentTitle('All Problems | AGNEX DSA Arena')

  const [searchParams, setSearchParams] = useSearchParams()
  const [page, setPage] = useState(1)
  const { progress, statusMap, cycleStatus, toggleBookmark, toggleRevision } = useArenaProgress()

  const filters = useMemo(() => readFiltersFromParams(searchParams), [searchParams])
  const selectedTopic = filters.topicId !== 'all' ? findArenaTopic(filters.topicId) : undefined

  const filteredQuestions = useMemo(
    () => filterArenaQuestions(ARENA_QUESTION_BANK, filters, statusMap, progress),
    [filters, statusMap, progress],
  )

  const paginated = useMemo(
    () => paginateArenaQuestions(filteredQuestions, page, PAGE_SIZE),
    [filteredQuestions, page],
  )

  const hasActiveFilters =
    filters.query.trim() !== '' ||
    filters.topicId !== 'all' ||
    filters.difficulty !== 'all' ||
    filters.status !== 'all' ||
    filters.tag !== 'all' ||
    filters.mode !== 'all'

  function handleFiltersChange(next: ArenaQuestionFilters) {
    setPage(1)
    setSearchParams(writeFiltersToParams(next), { replace: true })
  }

  function handleReset() {
    setPage(1)
    setSearchParams(writeFiltersToParams(DEFAULT_ARENA_FILTERS), { replace: true })
  }

  const headingTitle = selectedTopic
    ? selectedTopic.name
    : filters.mode === 'bookmarks'
      ? 'Bookmarked Questions'
      : filters.mode === 'revision'
        ? 'Revision Queue'
        : filters.mode === 'placement'
          ? 'Placement Questions'
          : 'All Problems'

  return (
    <div className="ux-page">
      <header className="ux-page-head">
        <div>
          <h1>{headingTitle}</h1>
          <p className="ux-muted">
            {selectedTopic
              ? `Stage ${selectedTopic.stageNumber} · ${selectedTopic.shortDescription}`
              : 'Original AGNEX problems organized for calm, focused practice.'}
          </p>
        </div>
        <span className="ux-count-pill arena-mono">
          {paginated.totalItems} {paginated.totalItems === 1 ? 'problem' : 'problems'}
        </span>
      </header>

      <ArenaSearchFilters
        filters={filters}
        onChange={handleFiltersChange}
        onReset={handleReset}
        hasActiveFilters={hasActiveFilters}
      />

      {paginated.items.length > 0 ? (
        <>
          <ArenaQuestionList
            questions={paginated.items}
            statusMap={statusMap}
            progressMap={progress}
            onCycleStatus={cycleStatus}
            onToggleBookmark={toggleBookmark}
            onToggleRevision={toggleRevision}
          />

          {paginated.totalPages > 1 && (
            <nav className="ux-pagination" aria-label="Problem list pagination">
              <button
                type="button"
                className="secondary-button"
                disabled={paginated.page <= 1}
                onClick={() => setPage(paginated.page - 1)}
              >
                ← Previous
              </button>
              <span className="arena-mono ux-muted-sm">
                Page {paginated.page} of {paginated.totalPages}
              </span>
              <button
                type="button"
                className="secondary-button"
                disabled={paginated.page >= paginated.totalPages}
                onClick={() => setPage(paginated.page + 1)}
              >
                Next →
              </button>
            </nav>
          )}
        </>
      ) : (
        <EmptyState
          title="No problems found"
          message={
            filters.mode === 'bookmarks' || filters.mode === 'revision'
              ? 'Save a question using the Bookmark or Revision icon in All Problems to build your queue.'
              : 'Try adjusting your search query or clearing your active filters.'
          }
        >
          <button type="button" className="primary-button" onClick={handleReset}>
            Reset filters
          </button>
        </EmptyState>
      )}
    </div>
  )
}

export default ArenaProblemsPage

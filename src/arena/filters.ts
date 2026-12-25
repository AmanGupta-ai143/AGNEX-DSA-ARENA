import { findArenaTopic } from './topics.ts'
import type {
  ArenaDifficulty,
  ArenaProgressMap,
  ArenaProgressOverviewData,
  ArenaPublicQuestion,
  ArenaQuestionFilters,
  ArenaQuestionStatus,
  ArenaQuestionSummary,
  DifficultyBreakdownCounts,
  PaginatedResult,
} from './types.ts'

export const DEFAULT_ARENA_FILTERS: ArenaQuestionFilters = {
  query: '',
  topicId: 'all',
  difficulty: 'all',
  status: 'all',
  tag: 'all',
  mode: 'all',
  sortBy: 'stage',
}

const DIFFICULTY_RANK: Record<ArenaDifficulty, number> = {
  easy: 1,
  medium: 2,
  hard: 3,
}

export function getQuestionStatus(
  questionId: string,
  statusMap: Readonly<Record<string, ArenaQuestionStatus>>,
): ArenaQuestionStatus {
  return statusMap[questionId] ?? 'not_started'
}

export function isPlacementCoreQuestion(question: ArenaPublicQuestion): boolean {
  return (
    question.placementTags.includes('Important for Placements') ||
    question.placementTags.includes('Frequently Asked in Interviews')
  )
}

export function filterArenaQuestions<T extends ArenaQuestionSummary>(
  questions: readonly T[],
  filters: ArenaQuestionFilters,
  statusMap: Readonly<Record<string, ArenaQuestionStatus>> = {},
  progressMap: ArenaProgressMap = {},
): T[] {
  const normalizedQuery = filters.query.trim().toLowerCase()

  const filtered = questions.filter((question) => {
    if (filters.topicId !== 'all' && question.topicId !== filters.topicId) {
      return false
    }
    if (filters.difficulty !== 'all' && question.difficulty !== filters.difficulty) {
      return false
    }
    if (filters.status !== 'all') {
      const currentStatus = getQuestionStatus(question.id, statusMap)
      if (currentStatus !== filters.status) return false
    }

    const rec = progressMap[question.id]
    if (filters.mode === 'bookmarks' && !rec?.bookmarked) {
      return false
    }
    if (filters.mode === 'revision' && !rec?.needsRevision && rec?.status !== 'attempted') {
      return false
    }
    if (filters.mode === 'placement') {
      const maybeFull = question as Partial<ArenaPublicQuestion>
      if (Array.isArray(maybeFull.placementTags)) {
        if (!isPlacementCoreQuestion(question as unknown as ArenaPublicQuestion)) return false
      }
    }

    if (filters.tag !== 'all') {
      const maybeFull = question as Partial<ArenaPublicQuestion>
      const allTags = [
        ...question.tags,
        ...(maybeFull.placementTags ?? []),
        ...(maybeFull.patternTags ?? []),
      ]
      if (!allTags.includes(filters.tag)) return false
    }

    if (normalizedQuery !== '') {
      const maybeFull = question as Partial<ArenaPublicQuestion>
      const haystack = [
        question.id,
        question.title,
        question.topicId.replaceAll('-', ' '),
        ...question.tags,
        ...(maybeFull.placementTags ?? []),
        ...(maybeFull.patternTags ?? []),
      ]
        .join(' ')
        .toLowerCase()
      if (!haystack.includes(normalizedQuery)) return false
    }
    return true
  })

  return [...filtered].sort((a, b) => {
    if (filters.sortBy === 'title') return a.title.localeCompare(b.title)
    if (filters.sortBy === 'difficulty') {
      const rankDiff = DIFFICULTY_RANK[a.difficulty] - DIFFICULTY_RANK[b.difficulty]
      return rankDiff !== 0 ? rankDiff : a.id.localeCompare(b.id)
    }
    if (filters.sortBy === 'stage') {
      const stageA = findArenaTopic(a.topicId)?.order ?? 99
      const stageB = findArenaTopic(b.topicId)?.order ?? 99
      if (stageA !== stageB) return stageA - stageB
      const rankDiff = DIFFICULTY_RANK[a.difficulty] - DIFFICULTY_RANK[b.difficulty]
      return rankDiff !== 0 ? rankDiff : a.id.localeCompare(b.id)
    }
    return a.id.localeCompare(b.id)
  })
}

export function paginateArenaQuestions<T>(
  items: readonly T[],
  requestedPage: number,
  pageSize: number,
): PaginatedResult<T> {
  const safePageSize = Math.max(1, Math.floor(pageSize))
  const totalItems = items.length
  const totalPages = Math.max(1, Math.ceil(totalItems / safePageSize))
  const page = Math.min(Math.max(1, Math.floor(requestedPage)), totalPages)
  const start = (page - 1) * safePageSize
  return {
    items: items.slice(start, start + safePageSize),
    page,
    pageSize: safePageSize,
    totalItems,
    totalPages,
  }
}

export function computeDifficultyCounts(
  questions: readonly ArenaQuestionSummary[],
): DifficultyBreakdownCounts {
  const counts: DifficultyBreakdownCounts = { easy: 0, medium: 0, hard: 0, total: 0 }
  for (const question of questions) {
    counts[question.difficulty] += 1
    counts.total += 1
  }
  return counts
}

export function computeTopicCounts(
  questions: readonly ArenaQuestionSummary[],
): Record<string, number> {
  const counts: Record<string, number> = {}
  for (const question of questions) {
    counts[question.topicId] = (counts[question.topicId] ?? 0) + 1
  }
  return counts
}

export function computeProgressOverview(
  questions: readonly ArenaQuestionSummary[],
  statusMap: Readonly<Record<string, ArenaQuestionStatus>> = {},
  isSampleData = false,
): ArenaProgressOverviewData {
  const byDifficulty = computeDifficultyCounts(questions)
  const solvedByDifficulty: DifficultyBreakdownCounts = { easy: 0, medium: 0, hard: 0, total: 0 }
  let solvedCount = 0
  let attemptedCount = 0

  for (const question of questions) {
    const status = getQuestionStatus(question.id, statusMap)
    if (status === 'solved') {
      solvedCount += 1
      solvedByDifficulty[question.difficulty] += 1
      solvedByDifficulty.total += 1
    } else if (status === 'attempted') {
      attemptedCount += 1
    }
  }

  const totalQuestions = questions.length
  const notStartedCount = Math.max(0, totalQuestions - solvedCount - attemptedCount)
  const completionPercent =
    totalQuestions === 0 ? 0 : Math.min(100, Math.round((solvedCount / totalQuestions) * 100))

  return {
    totalQuestions,
    solvedCount,
    attemptedCount,
    notStartedCount,
    completionPercent,
    byDifficulty,
    solvedByDifficulty,
    isSampleData,
  }
}

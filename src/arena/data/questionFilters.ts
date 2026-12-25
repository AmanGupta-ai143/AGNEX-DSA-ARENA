import type {
  ArenaDifficulty,
  ArenaPublicQuestion,
  ArenaQuestionFilters,
  ArenaQuestionStatus,
  ArenaStudentProgress,
} from '../types.ts'
import { PUBLIC_ARENA_QUESTIONS } from './publicQuestions.ts'

export const DEFAULT_ARENA_FILTERS: ArenaQuestionFilters = {
  query: '',
  topicId: 'all',
  difficulty: 'all',
  status: 'all',
  language: 'all',
  bookmarkedOnly: false,
  tag: 'all',
}

export function findPublicQuestionBySlug(
  slug: string,
  questions: readonly ArenaPublicQuestion[] = PUBLIC_ARENA_QUESTIONS,
): ArenaPublicQuestion | undefined {
  return questions.find((q) => q.slug === slug)
}

export function getUniqueTags(
  questions: readonly ArenaPublicQuestion[] = PUBLIC_ARENA_QUESTIONS,
): string[] {
  const tags = new Set<string>()
  for (const question of questions) {
    for (const tag of question.tags) tags.add(tag)
  }
  return Array.from(tags).sort()
}

export function getPublishedCountByTopic(
  topicId: string,
  questions: readonly ArenaPublicQuestion[] = PUBLIC_ARENA_QUESTIONS,
): number {
  return questions.filter((q) => q.topicId === topicId).length
}

export function getPublishedCountByDifficulty(
  difficulty: ArenaDifficulty,
  questions: readonly ArenaPublicQuestion[] = PUBLIC_ARENA_QUESTIONS,
): number {
  return questions.filter((q) => q.difficulty === difficulty).length
}

/**
 * Pure client-side filtering for public question metadata.
 * When `progressByQuestionId` is omitted (Phase 3/4 before persistence),
 * every question defaults to `not_started` and `bookmarked: false`.
 */
export function filterPublicQuestions(
  questions: readonly ArenaPublicQuestion[],
  filters: ArenaQuestionFilters,
  progressByQuestionId?: ReadonlyMap<string, ArenaStudentProgress>,
): ArenaPublicQuestion[] {
  const normalizedQuery = filters.query.trim().toLowerCase()

  return questions.filter((question) => {
    if (filters.topicId !== 'all' && question.topicId !== filters.topicId) return false
    if (filters.difficulty !== 'all' && question.difficulty !== filters.difficulty) return false
    if (filters.language !== 'all' && !question.supportedLanguages.includes(filters.language)) {
      return false
    }
    if (filters.tag !== 'all' && !question.tags.includes(filters.tag)) return false

    const progress = progressByQuestionId?.get(question.id)
    const status: ArenaQuestionStatus = progress?.status ?? 'not_started'
    const bookmarked = progress?.bookmarked ?? false

    if (filters.status !== 'all' && status !== filters.status) return false
    if (filters.bookmarkedOnly && !bookmarked) return false

    if (normalizedQuery !== '') {
      const haystack = [
        question.id,
        question.title,
        question.subtopic,
        question.topicId,
        ...question.tags,
      ]
        .join(' ')
        .toLowerCase()
      if (!haystack.includes(normalizedQuery)) return false
    }

    return true
  })
}

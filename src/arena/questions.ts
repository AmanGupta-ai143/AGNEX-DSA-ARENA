import { ARENA_QUESTION_BANK } from './bank/index.ts'
import type { ArenaPublicQuestion } from './types.ts'

export { ARENA_QUESTION_BANK }

/**
 * Backward-compatible alias used by Phase 1 components and filters.
 * All 100 entries in Phase 2 are verified original AGNEX questions.
 */
export const ARENA_SAMPLE_QUESTIONS: readonly ArenaPublicQuestion[] = ARENA_QUESTION_BANK

const BY_ID = new Map<string, ArenaPublicQuestion>(
  ARENA_QUESTION_BANK.map((question) => [question.id, question]),
)

const BY_SLUG = new Map<string, ArenaPublicQuestion>(
  ARENA_QUESTION_BANK.map((question) => [question.slug, question]),
)

export function findArenaQuestionById(id: string): ArenaPublicQuestion | undefined {
  return BY_ID.get(id)
}

export function findArenaQuestionBySlug(slug: string): ArenaPublicQuestion | undefined {
  return BY_SLUG.get(slug)
}

/**
 * Deterministic Daily Challenge picker based on local calendar date (YYYY-MM-DD).
 * Prefers Easy/Medium problems when the student has solved fewer than 20 items,
 * and unlocks Hard challenges as progress grows.
 */
export function pickDailyChallenge(
  questions: readonly ArenaPublicQuestion[],
  solvedCount: number,
  dateKey: string = new Date().toISOString().slice(0, 10),
): ArenaPublicQuestion | undefined {
  if (questions.length === 0) return undefined
  const pool =
    solvedCount < 10
      ? questions.filter((q) => q.difficulty === 'easy')
      : solvedCount < 35
        ? questions.filter((q) => q.difficulty === 'easy' || q.difficulty === 'medium')
        : questions
  const candidates = pool.length > 0 ? pool : questions

  let hash = 0
  for (let i = 0; i < dateKey.length; i += 1) {
    hash = (hash * 31 + dateKey.charCodeAt(i)) >>> 0
  }
  return candidates[hash % candidates.length]
}

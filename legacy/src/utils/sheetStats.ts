import type {
  DifficultyCounts,
  DifficultyLevel,
  DsaSheet,
  SheetTopic,
} from '../types/sheet.ts'

export const DIFFICULTY_LEVELS: readonly DifficultyLevel[] = [
  'easy',
  'medium',
  'hard',
]

export const DIFFICULTY_LABELS: Record<DifficultyLevel, string> = {
  easy: 'Easy',
  medium: 'Medium',
  hard: 'Hard',
}

export interface SheetStats {
  total: number
  difficulty: DifficultyCounts
  completed: number
  percent: number
}

export function sumDifficulty(counts: DifficultyCounts): number {
  return counts.easy + counts.medium + counts.hard
}

export function getTopicQuestionCount(topic: SheetTopic): number {
  return sumDifficulty(topic.difficulty)
}

export function getCompletionPercent(completed: number, total: number): number {
  if (total <= 0) return 0
  const clamped = Math.min(Math.max(completed, 0), total)
  return Math.round((clamped / total) * 100)
}

/** Every number a card or detail page shows is derived here from the topics. */
export function getSheetStats(
  sheet: DsaSheet,
  completedOverride?: number,
): SheetStats {
  const difficulty: DifficultyCounts = { easy: 0, medium: 0, hard: 0 }
  for (const topic of sheet.topics) {
    for (const level of DIFFICULTY_LEVELS) {
      difficulty[level] += topic.difficulty[level]
    }
  }
  const total = sumDifficulty(difficulty)
  // Use the signed-in user's real count when given, otherwise the mock number.
  const requested = completedOverride ?? sheet.mockCompletedQuestions
  const completed = Math.min(Math.max(requested, 0), total)
  return {
    total,
    difficulty,
    completed,
    percent: getCompletionPercent(completed, total),
  }
}

/** How many of the given question ids are marked completed. */
export function countCompleted(
  questionIds: ReadonlySet<string>,
  completedIds: ReadonlySet<string>,
): number {
  let count = 0
  for (const id of questionIds) if (completedIds.has(id)) count += 1
  return count
}

import type { DifficultyCounts, DifficultyLevel, QuestionPlatform } from '../types/sheet.ts'
import curatedFile from '../../content/curated-questions.json' with { type: 'json' }

export interface CuratedQuestion {
  title: string
  difficulty: DifficultyLevel
  platform: QuestionPlatform
  url: string
}

type CuratedFile = Record<string, CuratedQuestion[] | string>

/** Hand-picked questions keyed by `${sheetId}/${topicId}` (see content/curated-questions.json). */
export const CURATED_QUESTIONS: Readonly<Record<string, readonly CuratedQuestion[]>> =
  Object.fromEntries(
    Object.entries(curatedFile as CuratedFile).filter(
      (entry): entry is [string, CuratedQuestion[]] => Array.isArray(entry[1]),
    ),
  )

export function curatedKey(sheetId: string, topicId: string): string {
  return `${sheetId}/${topicId}`
}

export function countByDifficulty(questions: readonly CuratedQuestion[]): DifficultyCounts {
  const counts: DifficultyCounts = { easy: 0, medium: 0, hard: 0 }
  for (const question of questions) counts[question.difficulty] += 1
  return counts
}

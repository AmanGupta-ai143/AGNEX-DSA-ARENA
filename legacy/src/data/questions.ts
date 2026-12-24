import type {
  DsaSheet,
  QuestionPlatform,
  SheetQuestion,
  SheetTopic,
} from '../types/sheet.ts'
import { DIFFICULTY_LABELS, DIFFICULTY_LEVELS } from '../utils/sheetStats.ts'
import { CURATED_QUESTIONS, curatedKey } from './curatedQuestions.ts'

/**
 * SAMPLE DATA ONLY.
 *
 * Most questions are generated placeholders built from each topic's
 * difficulty counts, so the numbers always match the sheet page. They have
 * no links yet. Hand-picked questions with real links live in
 * content/curated-questions.json. Only short titles are stored, never
 * problem statements or solutions.
 */

const PLATFORMS: readonly QuestionPlatform[] = ['leetcode', 'geeksforgeeks']

export function getTopicQuestions(
  sheetId: string,
  topic: SheetTopic,
): SheetQuestion[] {
  const curatedList = CURATED_QUESTIONS[curatedKey(sheetId, topic.id)]
  if (curatedList) {
    return curatedList.map((question, index) => ({
      ...question,
      id: `${sheetId}-${topic.id}-${index + 1}`,
    }))
  }

  const questions: SheetQuestion[] = []
  for (const level of DIFFICULTY_LEVELS) {
    for (let n = 1; n <= topic.difficulty[level]; n += 1) {
      const index = questions.length
      questions.push({
        id: `${sheetId}-${topic.id}-${index + 1}`,
        title: `${topic.name}: ${DIFFICULTY_LABELS[level]} practice question ${n}`,
        difficulty: level,
        platform: PLATFORMS[index % PLATFORMS.length],
        url: null,
      })
    }
  }
  return questions
}

const sheetQuestionIdCache = new WeakMap<DsaSheet, ReadonlySet<string>>()

/** Every question id in a sheet (cached, because sheets are static data). */
export function getSheetQuestionIds(sheet: DsaSheet): ReadonlySet<string> {
  const cached = sheetQuestionIdCache.get(sheet)
  if (cached) return cached
  const ids = new Set<string>()
  for (const topic of sheet.topics) {
    for (const question of getTopicQuestions(sheet.id, topic)) ids.add(question.id)
  }
  sheetQuestionIdCache.set(sheet, ids)
  return ids
}

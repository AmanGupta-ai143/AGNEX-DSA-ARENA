import type { DsaSheet, SheetQuestion } from '../types/sheet.ts'
import { SHEETS } from './sheets.ts'
import { getTopicQuestions } from './questions.ts'

export interface QuestionIndexEntry {
  question: SheetQuestion
  sheetId: string
  sheetName: string
  topicId: string
  topicName: string
}

export function buildQuestionIndex(sheets: readonly DsaSheet[]): Map<string, QuestionIndexEntry> {
  const index = new Map<string, QuestionIndexEntry>()
  for (const sheet of sheets) {
    for (const topic of sheet.topics) {
      for (const question of getTopicQuestions(sheet.id, topic)) {
        index.set(question.id, {
          question,
          sheetId: sheet.id,
          sheetName: sheet.name,
          topicId: topic.id,
          topicName: topic.name,
        })
      }
    }
  }
  return index
}

/** Lookup of every question in the app by id; built once, since the data is static. */
export const QUESTION_INDEX: ReadonlyMap<string, QuestionIndexEntry> = buildQuestionIndex(SHEETS)

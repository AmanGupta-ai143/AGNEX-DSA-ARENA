import type { DifficultyLevel, DsaSheet } from '../types/sheet.ts'
import type { QuestionIndexEntry } from '../data/questionIndex.ts'
import { getSheetQuestionIds } from '../data/questions.ts'
import { countCompleted, DIFFICULTY_LEVELS, getCompletionPercent, getSheetStats } from './sheetStats.ts'

export interface CountOfTotal {
  completed: number
  total: number
  percent: number
}

export interface SheetProgress extends CountOfTotal {
  sheet: DsaSheet
}

export interface DashboardStats {
  overall: CountOfTotal
  byDifficulty: Record<DifficultyLevel, CountOfTotal>
  sheets: SheetProgress[]
  bookmarks: QuestionIndexEntry[]
}

/** "<1%" for tiny but real progress, so it never reads as zero. */
export function formatPercent(count: CountOfTotal): string {
  return count.completed > 0 && count.percent === 0 ? '<1%' : `${count.percent}%`
}

function countOf(completed: number, total: number): CountOfTotal {
  return { completed, total, percent: getCompletionPercent(completed, total) }
}

/**
 * Everything the dashboard shows, computed from the user's saved ids.
 * Ids that no longer exist in the app's data (stale rows) are ignored.
 * "Overall" adds up questions per sheet, so a problem that appears in two
 * sheets counts once in each.
 */
export function getDashboardStats(
  sheets: readonly DsaSheet[],
  index: ReadonlyMap<string, QuestionIndexEntry>,
  completedIds: ReadonlySet<string>,
  bookmarkedIds: ReadonlySet<string>,
): DashboardStats {
  const difficultyTotals: Record<DifficultyLevel, number> = { easy: 0, medium: 0, hard: 0 }
  const difficultyDone: Record<DifficultyLevel, number> = { easy: 0, medium: 0, hard: 0 }
  for (const entry of index.values()) {
    difficultyTotals[entry.question.difficulty] += 1
    if (completedIds.has(entry.question.id)) difficultyDone[entry.question.difficulty] += 1
  }

  const sheetRows = sheets.map((sheet) => {
    const total = getSheetStats(sheet).total
    return { sheet, ...countOf(countCompleted(getSheetQuestionIds(sheet), completedIds), total) }
  })

  const bookmarks: QuestionIndexEntry[] = []
  for (const id of bookmarkedIds) {
    const entry = index.get(id)
    if (entry) bookmarks.push(entry)
  }
  bookmarks.sort(
    (a, b) =>
      a.sheetName.localeCompare(b.sheetName) ||
      a.topicName.localeCompare(b.topicName) ||
      a.question.id.localeCompare(b.question.id, undefined, { numeric: true }),
  )

  const overallDone = sheetRows.reduce((sum, row) => sum + row.completed, 0)
  const overallTotal = sheetRows.reduce((sum, row) => sum + row.total, 0)

  return {
    overall: countOf(overallDone, overallTotal),
    byDifficulty: {
      easy: countOf(difficultyDone.easy, difficultyTotals.easy),
      medium: countOf(difficultyDone.medium, difficultyTotals.medium),
      hard: countOf(difficultyDone.hard, difficultyTotals.hard),
    },
    sheets: sheetRows,
    bookmarks,
  }
}

export interface NoteEntry extends QuestionIndexEntry {
  text: string
}

/** Notes joined with where their question lives, in a stable readable order. Stale ids are ignored. */
export function getNoteEntries(
  index: ReadonlyMap<string, QuestionIndexEntry>,
  notes: ReadonlyMap<string, string>,
): NoteEntry[] {
  const entries: NoteEntry[] = []
  for (const [id, text] of notes) {
    const entry = index.get(id)
    if (entry) entries.push({ ...entry, text })
  }
  return entries.sort(
    (a, b) =>
      a.sheetName.localeCompare(b.sheetName) ||
      a.topicName.localeCompare(b.topicName) ||
      a.question.id.localeCompare(b.question.id, undefined, { numeric: true }),
  )
}

export { DIFFICULTY_LEVELS }

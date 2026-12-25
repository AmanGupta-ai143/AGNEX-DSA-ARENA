import type { QuestionFilters, SheetQuestion } from '../types/sheet.ts'

export const DEFAULT_QUESTION_FILTERS: QuestionFilters = {
  difficulty: 'all',
  status: 'all',
  bookmarkedOnly: false,
}

export function filterQuestions(
  questions: readonly SheetQuestion[],
  filters: QuestionFilters,
  completedIds: ReadonlySet<string>,
  bookmarkedIds: ReadonlySet<string>,
): SheetQuestion[] {
  return questions.filter((question) => {
    if (filters.difficulty !== 'all' && question.difficulty !== filters.difficulty) {
      return false
    }
    const isDone = completedIds.has(question.id)
    if (filters.status === 'completed' && !isDone) return false
    if (filters.status === 'pending' && isDone) return false
    if (filters.bookmarkedOnly && !bookmarkedIds.has(question.id)) return false
    return true
  })
}

/** Returns a new set with the id added, or removed if it was present. */
export function toggleId(ids: ReadonlySet<string>, id: string): Set<string> {
  const next = new Set(ids)
  if (next.has(id)) next.delete(id)
  else next.add(id)
  return next
}

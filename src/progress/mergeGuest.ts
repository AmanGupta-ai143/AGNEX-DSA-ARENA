import type { ProgressFlags } from './progressRepository.ts'
import { normalizeNote } from '../utils/notes.ts'

export interface ProgressMergePlan {
  /** Rows to write: the union of what the account already had and the guest marked. */
  upserts: { questionId: string; flags: ProgressFlags }[]
  completedAdded: number
  bookmarksAdded: number
}

/**
 * Union merge: a flag the account already has is never cleared, and a flag the
 * guest set is added. Unknown question ids are ignored (the database would
 * reject them and fail the whole batch).
 */
export function planProgressMerge(
  account: ReadonlyMap<string, ProgressFlags>,
  guest: ReadonlyMap<string, ProgressFlags>,
  isKnownQuestion: (id: string) => boolean,
): ProgressMergePlan {
  const plan: ProgressMergePlan = { upserts: [], completedAdded: 0, bookmarksAdded: 0 }
  for (const [questionId, guestFlags] of guest) {
    if (!isKnownQuestion(questionId)) continue
    const current = account.get(questionId) ?? { completed: false, bookmarked: false }
    const merged = {
      completed: current.completed || guestFlags.completed,
      bookmarked: current.bookmarked || guestFlags.bookmarked,
    }
    if (merged.completed === current.completed && merged.bookmarked === current.bookmarked) continue
    if (merged.completed && !current.completed) plan.completedAdded += 1
    if (merged.bookmarked && !current.bookmarked) plan.bookmarksAdded += 1
    plan.upserts.push({ questionId, flags: merged })
  }
  return plan
}

export interface NotesMergePlan {
  inserts: { questionId: string; body: string }[]
  /** Guest notes not added because that question already has a note in the account. */
  skipped: number
}

/** An existing account note is never overwritten. */
export function planNotesMerge(
  account: ReadonlyMap<string, string>,
  guest: ReadonlyMap<string, string>,
  isKnownQuestion: (id: string) => boolean,
): NotesMergePlan {
  const plan: NotesMergePlan = { inserts: [], skipped: 0 }
  for (const [questionId, text] of guest) {
    if (!isKnownQuestion(questionId)) continue
    const body = normalizeNote(text)
    if (body === null) continue
    if (account.has(questionId)) {
      if (account.get(questionId) !== body) plan.skipped += 1
      continue
    }
    plan.inserts.push({ questionId, body })
  }
  return plan
}

export interface MergeSummary {
  completedAdded: number
  bookmarksAdded: number
  notesAdded: number
  notesSkipped: number
}

const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`

/** A friendly one-paragraph result for the person. */
export function formatMergeSummary(summary: MergeSummary): string {
  const parts: string[] = []
  if (summary.completedAdded) parts.push(plural(summary.completedAdded, 'completed question', 'completed questions'))
  if (summary.bookmarksAdded) parts.push(plural(summary.bookmarksAdded, 'bookmark', 'bookmarks'))
  if (summary.notesAdded) parts.push(plural(summary.notesAdded, 'note', 'notes'))

  let text: string
  if (parts.length === 0) {
    text = 'Everything you marked was already in your account.'
  } else if (parts.length === 1) {
    text = `Added ${parts[0]} to your account.`
  } else {
    text = `Added ${parts.slice(0, -1).join(', ')} and ${parts[parts.length - 1]} to your account.`
  }
  if (summary.notesSkipped) {
    text += ` ${plural(summary.notesSkipped, 'note was', 'notes were')} skipped because ${summary.notesSkipped === 1 ? 'that question already has' : 'those questions already have'} a different note in your account.`
  }
  return text
}

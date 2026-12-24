import { describe, expect, it } from 'vitest'
import type { ProgressFlags } from './progressRepository.ts'
import { formatMergeSummary, planNotesMerge, planProgressMerge } from './mergeGuest.ts'

const known = (id: string) => id.startsWith('q')
const flags = (completed: boolean, bookmarked: boolean): ProgressFlags => ({ completed, bookmarked })

describe('planProgressMerge', () => {
  it('adds new marks and never clears what the account already has', () => {
    const account = new Map([['q1', flags(true, false)], ['q2', flags(false, true)]])
    const guest = new Map([
      ['q1', flags(false, true)], // account completed stays; bookmark is added
      ['q2', flags(true, false)], // account bookmark stays; completion is added
      ['q3', flags(true, true)], // brand new
    ])
    const plan = planProgressMerge(account, guest, known)
    const byId = Object.fromEntries(plan.upserts.map((u) => [u.questionId, u.flags]))
    expect(byId).toEqual({ q1: flags(true, true), q2: flags(true, true), q3: flags(true, true) })
    expect(plan.completedAdded).toBe(2) // q2, q3
    expect(plan.bookmarksAdded).toBe(2) // q1, q3
  })

  it('skips entries that change nothing and unknown questions', () => {
    const account = new Map([['q1', flags(true, true)]])
    const guest = new Map([['q1', flags(true, false)], ['zzz', flags(true, false)]])
    expect(planProgressMerge(account, guest, known).upserts).toEqual([])
  })

  it('does nothing for an empty guest', () => {
    expect(planProgressMerge(new Map(), new Map(), known)).toEqual({ upserts: [], completedAdded: 0, bookmarksAdded: 0 })
  })
})

describe('planNotesMerge', () => {
  it('adds notes for questions without one and never overwrites an existing note', () => {
    const account = new Map([['q1', 'account note']])
    const guest = new Map([['q1', 'guest note'], ['q2', '  fresh note  '], ['q3', '   '], ['zzz', 'unknown']])
    const plan = planNotesMerge(account, guest, known)
    expect(plan.inserts).toEqual([{ questionId: 'q2', body: 'fresh note' }])
    expect(plan.skipped).toBe(1)
  })

  it('does not count an identical note as skipped', () => {
    expect(planNotesMerge(new Map([['q1', 'same']]), new Map([['q1', 'same']]), known)).toEqual({ inserts: [], skipped: 0 })
  })
})

describe('formatMergeSummary', () => {
  it('reads naturally for one, two and three kinds of items', () => {
    expect(formatMergeSummary({ completedAdded: 1, bookmarksAdded: 0, notesAdded: 0, notesSkipped: 0 })).toBe('Added 1 completed question to your account.')
    expect(formatMergeSummary({ completedAdded: 3, bookmarksAdded: 1, notesAdded: 0, notesSkipped: 0 })).toBe('Added 3 completed questions and 1 bookmark to your account.')
    expect(formatMergeSummary({ completedAdded: 2, bookmarksAdded: 1, notesAdded: 4, notesSkipped: 0 })).toBe('Added 2 completed questions, 1 bookmark and 4 notes to your account.')
  })
  it('explains skipped notes and the nothing-new case', () => {
    expect(formatMergeSummary({ completedAdded: 0, bookmarksAdded: 0, notesAdded: 0, notesSkipped: 0 })).toBe('Everything you marked was already in your account.')
    expect(formatMergeSummary({ completedAdded: 1, bookmarksAdded: 0, notesAdded: 0, notesSkipped: 2 })).toContain('2 notes were skipped because those questions already have a different note')
  })
})

import { describe, expect, it } from 'vitest'
import { QUESTION_INDEX } from '../data/questionIndex.ts'
import { SHEETS } from '../data/sheets.ts'
import { getSheetQuestionIds } from '../data/questions.ts'
import { formatPercent, getDashboardStats, getNoteEntries } from './dashboardStats.ts'

const custom = SHEETS.find((s) => s.id === 'agnex-custom')!
const customIds = [...getSheetQuestionIds(custom)]

describe('getDashboardStats', () => {
  it('starts at zero for a new user but still knows the totals', () => {
    const stats = getDashboardStats(SHEETS, QUESTION_INDEX, new Set(), new Set())
    expect(stats.overall.completed).toBe(0)
    expect(stats.overall.total).toBe(515)
    expect(stats.bookmarks).toEqual([])
    expect(stats.sheets).toHaveLength(6)
  })

  it('counts completions per sheet, overall and per difficulty', () => {
    const done = new Set(customIds.slice(0, 12))
    const stats = getDashboardStats(SHEETS, QUESTION_INDEX, done, new Set())
    expect(stats.sheets.find((r) => r.sheet.id === 'agnex-custom')).toMatchObject({ completed: 12, total: 55 })
    expect(stats.overall.completed).toBe(12)
    const byLevel = stats.byDifficulty
    expect(byLevel.easy.completed + byLevel.medium.completed + byLevel.hard.completed).toBe(12)
    expect(byLevel.easy.total + byLevel.medium.total + byLevel.hard.total).toBe(stats.overall.total)
  })

  it('ignores ids that no longer exist', () => {
    const stats = getDashboardStats(SHEETS, QUESTION_INDEX, new Set(['deleted-question-1']), new Set(['deleted-question-2']))
    expect(stats.overall.completed).toBe(0)
    expect(stats.bookmarks).toEqual([])
  })

  it('lists bookmarks in a stable, readable order with their location', () => {
    const marked = new Set([customIds[5], customIds[0]])
    const { bookmarks } = getDashboardStats(SHEETS, QUESTION_INDEX, new Set(), marked)
    expect(bookmarks).toHaveLength(2)
    expect(bookmarks[0].sheetName).toBe('AGNEX Custom Sheet')
    expect(bookmarks.map((b) => b.question.id)).toEqual([...bookmarks.map((b) => b.question.id)].sort((a, b) => a.localeCompare(b, undefined, { numeric: true })))
  })
})

describe('formatPercent', () => {
  it('never shows tiny real progress as zero', () => {
    expect(formatPercent({ completed: 3, total: 1303, percent: 0 })).toBe('<1%')
    expect(formatPercent({ completed: 0, total: 1303, percent: 0 })).toBe('0%')
    expect(formatPercent({ completed: 57, total: 57, percent: 100 })).toBe('100%')
  })
})

describe('getNoteEntries', () => {
  it('joins notes with their location, sorts them, and drops stale ids', () => {
    const notes = new Map([
      [customIds[9], 'later'],
      [customIds[0], 'first'],
      ['deleted-question-1', 'stale'],
    ])
    const entries = getNoteEntries(QUESTION_INDEX, notes)
    expect(entries.map((e) => e.text)).toEqual(['first', 'later'])
    expect(entries[0]).toMatchObject({ sheetName: 'AGNEX Custom Sheet' })
  })
})

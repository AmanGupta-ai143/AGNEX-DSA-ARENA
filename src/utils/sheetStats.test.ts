import { describe, expect, it } from 'vitest'
import { SHEETS } from '../data/sheets.ts'
import { getSheetQuestionIds } from '../data/questions.ts'
import { countCompleted, getCompletionPercent, getSheetStats } from './sheetStats.ts'

describe('getSheetStats', () => {
  it('derives totals from topics so they always agree', () => {
    for (const sheet of SHEETS) {
      const stats = getSheetStats(sheet)
      const { easy, medium, hard } = stats.difficulty
      expect(stats.total).toBe(easy + medium + hard)
      expect(stats.completed).toBeLessThanOrEqual(stats.total)
    }
  })

  it('uses a real completed count when given, and the mock otherwise', () => {
    const sheet = SHEETS.find((s) => s.id === 'agnex-custom')!
    expect(getSheetStats(sheet).completed).toBe(sheet.mockCompletedQuestions)
    expect(getSheetStats(sheet, 10)).toMatchObject({ completed: 10, percent: 18 })
    expect(getSheetStats(sheet, 0).completed).toBe(0)
  })

  it('clamps nonsense values', () => {
    expect(getCompletionPercent(5, 0)).toBe(0)
    expect(getCompletionPercent(999, 10)).toBe(100)
    expect(getCompletionPercent(-3, 10)).toBe(0)
  })
})

describe('countCompleted', () => {
  it('only counts ids that belong to the sheet', () => {
    const sheet = SHEETS[0]
    const ids = getSheetQuestionIds(sheet)
    const done = new Set([...ids].slice(0, 7).concat(['some-other-sheet-1']))
    expect(countCompleted(ids, done)).toBe(7)
  })
})

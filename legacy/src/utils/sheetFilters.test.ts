import { describe, expect, it } from 'vitest'
import { SHEETS } from '../data/sheets.ts'
import { filterSheets } from './sheetFilters.ts'

describe('filterSheets', () => {
  it('returns everything for an empty query and the All filter', () => {
    expect(filterSheets(SHEETS, '', 'all')).toHaveLength(SHEETS.length)
  })
  it('searches names case-insensitively and ignores surrounding spaces', () => {
    expect(filterSheets(SHEETS, '  STRIVER ', 'all')).toHaveLength(2)
    expect(filterSheets(SHEETS, 'babbar', 'all')[0].id).toBe('love-babbar-450')
  })
  it('combines search with a category filter', () => {
    expect(filterSheets(SHEETS, 'striver', 'interview')).toHaveLength(1)
    expect(filterSheets(SHEETS, 'zzz', 'all')).toHaveLength(0)
  })
})

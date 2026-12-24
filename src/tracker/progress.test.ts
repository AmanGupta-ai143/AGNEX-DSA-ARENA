import { describe, expect, it } from 'vitest'
import { dailyCounts, parseProblemUrl, sheetProgress, upsert, type Entry } from './progress.ts'

const entry: Entry = {
  url: 'https://leetcode.com/problems/two-sum',
  title: 'Two Sum',
  platform: 'leetcode',
  status: 'solved',
  sheets: ['neetcode-150', 'striver-a2z'],
  solvedAt: null,
}

describe('progress', () => {
  it('gives link variants one identity and rejects other hosts', () => {
    expect(parseProblemUrl('https://leetcode.com/problems/Two-Sum/description/?x=1')?.url).toBe(entry.url)
    expect(parseProblemUrl('https://evil.com/problems/two-sum')).toBeNull()
    expect(parseProblemUrl('javascript:alert(1)')).toBeNull()
  })
  it('counts a problem once in each of its sheets', () => {
    const list = upsert(upsert([], entry), entry)
    expect(list).toHaveLength(1)
    expect(sheetProgress(list, 'neetcode-150', 150)).toEqual({ solved: 1, remaining: 149, percent: 0.7 })
    expect(sheetProgress(list, 'striver-a2z', null).percent).toBeNull()
    expect(dailyCounts(list, 7).at(-1)?.count).toBe(1)
  })
  it('does not count attempted problems', () => {
    const list = upsert([], { ...entry, status: 'attempted' })
    expect(sheetProgress(list, 'neetcode-150', 150).solved).toBe(0)
  })
})

import { describe, expect, it } from 'vitest'
import { getSafeQuestionUrl } from './safeUrl.ts'

describe('getSafeQuestionUrl', () => {
  it('accepts https links on allowed hosts', () => {
    expect(getSafeQuestionUrl('https://leetcode.com/problems/two-sum/')).toBe(
      'https://leetcode.com/problems/two-sum/',
    )
  })
  it.each([
    'javascript:alert(1)',
    'data:text/html,hi',
    'http://leetcode.com/x',
    'https://evil.com/x',
    'https://leetcode.com.evil.com/',
    'https://user:pw@leetcode.com/',
    'not a url',
  ])('rejects %s', (bad) => {
    expect(getSafeQuestionUrl(bad)).toBeNull()
  })
})

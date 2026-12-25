import { describe, expect, it } from 'vitest'
import { findArenaQuestionBySlug } from './questions.ts'
import { EDITOR_LANGUAGES, getStarterCode, slugToIdentifier } from './starterCode.ts'

describe('Phase 4 starter code & problem lookup', () => {
  it('converts problem slugs to valid camelCase and PascalCase identifiers', () => {
    expect(slugToIdentifier('balanced-running-sum')).toBe('balancedRunningSum')
    expect(slugToIdentifier('balanced-running-sum', true)).toBe('BalancedRunningSum')
    expect(slugToIdentifier('')).toBe('solve')
  })

  it('generates non-empty starter code for all 4 languages referencing the problem ID', () => {
    const q = findArenaQuestionBySlug('balanced-running-sum')
    expect(q).toBeDefined()
    for (const lang of EDITOR_LANGUAGES) {
      const code = getStarterCode(q!, lang.id)
      expect(code).toContain(q!.id)
      expect(code).toContain(q!.title)
      expect(code.length).toBeGreaterThan(60)
    }
  })

  it('returns undefined for an unknown slug', () => {
    expect(findArenaQuestionBySlug('does-not-exist-999')).toBeUndefined()
  })
})

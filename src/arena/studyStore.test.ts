import { describe, expect, it } from 'vitest'
import {
  createManualAttempt,
  formatOutcomeLabel,
  normalizeNoteBody,
} from './studyStore.ts'

describe('Phase 6 Arena study store helpers', () => {
  it('trims and caps personal note length at 4000 characters', () => {
    expect(normalizeNoteBody('  edge case: n = 0  ')).toBe('edge case: n = 0')
    expect(normalizeNoteBody('a'.repeat(5000)).length).toBe(4000)
  })

  it('always marks client-created attempts as manual (never judge_verified)', () => {
    const attempt = createManualAttempt('AGX-ARR-001', 'python', 'solved_manual', '  clean O(n)  ')
    expect(attempt.verificationSource).toBe('manual')
    expect(attempt.outcome).toBe('solved_manual')
    expect(attempt.language).toBe('python')
    expect(attempt.note).toBe('clean O(n)')
  })

  it('distinguishes manual vs judge-verified outcome labels clearly', () => {
    expect(formatOutcomeLabel('attempted')).toContain('Manual')
    expect(formatOutcomeLabel('solved_manual')).toContain('Manual')
    expect(formatOutcomeLabel('accepted')).toContain('Judge')
    expect(formatOutcomeLabel('rejected')).toContain('Judge')
  })
})

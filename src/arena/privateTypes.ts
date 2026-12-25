/**
 * SERVER-SIDE ONLY DATA CONTRACT
 * ---------------------------------------------------------------------------
 * These interfaces define private validation assets used by the future online
 * judge (Phase 8) and admin question manager (Phase 9).
 *
 * SECURITY RULE:
 * Never import real hidden test cases or reference solutions into frontend
 * bundles, Vite static imports, or public API responses.
 */

export interface ArenaHiddenTestCase {
  id: string
  input: string
  expectedOutput: string
  weight: number
  category: 'normal' | 'boundary' | 'edge' | 'stress'
}

export type SupportedJudgeLanguage = 'java' | 'cpp' | 'python' | 'javascript'

export interface ArenaReferenceSolution {
  language: SupportedJudgeLanguage
  code: string
  verifiedAt: string
  timeComplexity: string
  spaceComplexity: string
}

export interface ArenaPrivateQuestionAssets {
  questionId: string // matches ArenaPublicQuestion.id
  hiddenTestCases: readonly ArenaHiddenTestCase[]
  referenceSolutions: readonly ArenaReferenceSolution[]
  timeLimitMs: number
  memoryLimitMb: number
  internalNotes?: string
}

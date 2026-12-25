export type ArenaDifficulty = 'easy' | 'medium' | 'hard'

export type ArenaLanguage = 'Java' | 'C++' | 'Python'

export type ArenaQuestionStatus =
  | 'not_started'
  | 'attempted'
  | 'solved'
  | 'needs_revision'

export type ArenaCompletionSource = 'manual' | 'verified_judge'

export type ArenaExecutionMode = 'disabled_pending_judge'

export type ArenaNavId =
  | 'dashboard'
  | 'questions'
  | 'topics'
  | 'difficulty'
  | 'roadmap'
  | 'bookmarks'
  | 'submissions'
  | 'revision'
  | 'analytics'

export interface ArenaNavItem {
  id: ArenaNavId
  label: string
  shortLabel: string
  to: string
  end?: boolean
}

export interface ArenaDifficultyMeta {
  id: ArenaDifficulty
  label: string
  summary: string
  focusAreas: readonly string[]
}

export interface ArenaTopicMeta {
  id: string
  categoryNumber: string
  name: string
  description: string
  levelRange: string
  /** Count of question titles listed in the initial specification for this category. */
  plannedCount: number
  /** Verified original problems currently published in the live bank. */
  publishedCount: number
}

export interface ArenaRoadmapStage {
  stage: number
  title: string
  description: string
  topicIds: readonly string[]
  prerequisites: readonly string[]
}

/** Public example shown in the problem description and sample test-case tab. */
export interface ArenaExample {
  input: string
  output: string
  explanation?: string
}

/**
 * Strictly PUBLIC student-facing problem metadata.
 *
 * Security boundary: never add hidden test cases, reference solutions,
 * answer keys, hint bodies, or editorial bodies to this type. Those live
 * exclusively behind server-side APIs (see ArenaPrivateQuestionAssets).
 */
export interface ArenaPublicQuestion {
  id: string
  slug: string
  title: string
  topicId: string
  subtopic: string
  difficulty: ArenaDifficulty
  description: string
  constraints: readonly string[]
  inputFormat: string
  outputFormat: string
  examples: readonly ArenaExample[]
  tags: readonly string[]
  supportedLanguages: readonly ArenaLanguage[]
  starterCode: Readonly<Record<ArenaLanguage, string>>
  timeComplexity: string
  spaceComplexity: string
  externalResourceUrl: string | null
  /** Flags only — actual hint/editorial bodies stay server-side. */
  hintCount: number
  hasEditorial: boolean
  isSamplePreview: boolean
}

/**
 * Server-only / judge-only contract (type definition only — never bundled
 * as runtime data in the public frontend).
 */
export interface ArenaTestCase {
  id: string
  questionId: string
  input: string
  expectedOutput: string
  isHidden: boolean
  weight?: number
}

/**
 * Server-only / judge-only private entities kept logically separate from
 * public question metadata.
 */
export interface ArenaPrivateQuestionAssets {
  questionId: string
  testCases: readonly ArenaTestCase[]
  referenceSolutions: Partial<Record<ArenaLanguage, string>>
  hints: readonly string[]
  editorial: string | null
}

/** Per-student progress snapshot contract (persisted starting Phase 6/7). */
export interface ArenaStudentProgress {
  questionId: string
  status: ArenaQuestionStatus
  completionSource: ArenaCompletionSource
  bookmarked: boolean
  updatedAt: string
}

export interface ArenaQuestionFilters {
  query: string
  topicId: string
  difficulty: ArenaDifficulty | 'all'
  status: ArenaQuestionStatus | 'all'
  language: ArenaLanguage | 'all'
  bookmarkedOnly: boolean
  tag: string
}

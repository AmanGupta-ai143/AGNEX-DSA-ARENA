export type ArenaDifficulty = 'easy' | 'medium' | 'hard'

export type ArenaDifficultyFilter = 'all' | ArenaDifficulty

export type ArenaQuestionStatus = 'not_started' | 'attempted' | 'solved'

export type ArenaStatusFilter = 'all' | ArenaQuestionStatus

export type ArenaSortBy = 'stage' | 'id' | 'title' | 'difficulty'

export type ArenaPriority = 'essential' | 'very-high' | 'high' | 'medium'

export type ArenaViewMode = 'all' | 'placement' | 'bookmarks' | 'revision'

/**
 * Controlled placement-oriented and problem-solving tags.
 * Company-specific tags are intentionally excluded unless backed by verified
 * historical data (never imply official company sponsorship/history).
 */
export type ArenaPlacementTag =
  | 'Beginner Friendly'
  | 'Frequently Asked in Interviews'
  | 'Important for Placements'
  | 'Core DSA Concept'
  | 'Pattern Recognition'
  | 'Interview Challenge'
  | 'Advanced Problem Solving'

export interface ArenaQuestionExample {
  input: string
  output: string
  explanation: string
}

export interface ArenaStageMeta {
  id: string
  stageNumber: string // '01' .. '19'
  name: string
  shortDescription: string
  introduction: string
  codePrefix: string
  order: number
  priority: ArenaPriority
  targetQuestions: number
  placementCore: boolean
  learningObjectives: readonly string[]
  corePatterns: readonly string[]
  prerequisites: readonly string[]
  nextStageId: string | null
  revisionTips: readonly string[]
}

export interface ArenaPatternTrack {
  id: string
  title: string
  description: string
  sequence: readonly string[]
  stageIds: readonly string[]
}

/**
 * Summary shape used across list views and Phase 1–compatible helpers.
 */
export interface ArenaQuestionSummary {
  id: string
  slug: string
  title: string
  topicId: string
  difficulty: ArenaDifficulty
  tags: readonly string[]
  estimatedMinutes: number
  isSamplePreview?: boolean
}

/**
 * Full PUBLIC problem record bundled for AGNEX DSA Arena.
 * Never place hidden test cases, reference solutions, or internal grader
 * metadata on this type — see `src/arena/privateTypes.ts`.
 */
export interface ArenaPublicQuestion extends ArenaQuestionSummary {
  stageOrder: number
  statement: string
  inputFormat: string
  outputFormat: string
  constraints: readonly string[]
  examples: readonly ArenaQuestionExample[]
  hints: readonly string[]
  editorial: string
  optimalApproach: string
  timeComplexity: string
  spaceComplexity: string
  placementTags: readonly ArenaPlacementTag[]
  patternTags: readonly string[]
  relatedIds: readonly string[]
  verified: true
}

export interface ArenaQuestionFilters {
  query: string
  topicId: string // 'all' or stage id
  difficulty: ArenaDifficultyFilter
  status: ArenaStatusFilter
  tag: string // 'all' or placement/pattern tag
  mode: ArenaViewMode
  sortBy: ArenaSortBy
}

export interface DifficultyBreakdownCounts {
  easy: number
  medium: number
  hard: number
  total: number
}

export interface ArenaProgressOverviewData {
  totalQuestions: number
  solvedCount: number
  attemptedCount: number
  notStartedCount: number
  completionPercent: number
  byDifficulty: DifficultyBreakdownCounts
  solvedByDifficulty: DifficultyBreakdownCounts
  isSampleData: boolean
}

export interface ArenaProgressRecord {
  status: ArenaQuestionStatus
  bookmarked: boolean
  needsRevision: boolean
  verificationSource?: ArenaVerificationSource
  updatedAt: string
}

export type ArenaVerificationSource = 'manual' | 'judge_verified'

export type ArenaAttemptOutcome = 'attempted' | 'solved_manual' | 'accepted' | 'rejected'

export interface ArenaAttemptRecord {
  id: string
  questionId: string
  language: 'java' | 'cpp' | 'python' | 'javascript'
  outcome: ArenaAttemptOutcome
  verificationSource: ArenaVerificationSource
  note?: string
  createdAt: string
}

export interface ArenaNoteRecord {
  questionId: string
  body: string
  updatedAt: string
}

export type ArenaProgressMap = Readonly<Record<string, ArenaProgressRecord>>

export interface PaginatedResult<T> {
  items: T[]
  page: number
  pageSize: number
  totalItems: number
  totalPages: number
}

import { describe, expect, it } from 'vitest'
import {
  computeDifficultyCounts,
  computeProgressOverview,
  computeTopicCounts,
  DEFAULT_ARENA_FILTERS,
  filterArenaQuestions,
  paginateArenaQuestions,
} from './filters.ts'
import { ARENA_QUESTION_BANK, findArenaQuestionById, pickDailyChallenge } from './questions.ts'
import { ARENA_TOPICS, TOTAL_ROADMAP_TARGET } from './topics.ts'

describe('Arena 19-stage roadmap & 100-question bank integrity', () => {
  it('defines all 19 ordered stages matching the roadmap target blueprint', () => {
    expect(ARENA_TOPICS).toHaveLength(19)
    expect(TOTAL_ROADMAP_TARGET).toBe(233)
    expect(new Set(ARENA_TOPICS.map((t) => t.id)).size).toBe(19)
    expect(new Set(ARENA_TOPICS.map((t) => t.stageNumber)).size).toBe(19)
    for (const stage of ARENA_TOPICS) {
      expect(stage.learningObjectives.length).toBeGreaterThanOrEqual(2)
      expect(stage.corePatterns.length).toBeGreaterThanOrEqual(2)
      expect(stage.revisionTips.length).toBeGreaterThanOrEqual(1)
    }
  })

  it('contains exactly 100 validated unique questions with complete fields', () => {
    expect(ARENA_QUESTION_BANK).toHaveLength(100)

    const topicIds = new Set(ARENA_TOPICS.map((t) => t.id))
    const idSet = new Set(ARENA_QUESTION_BANK.map((q) => q.id))
    const slugSet = new Set(ARENA_QUESTION_BANK.map((q) => q.slug))
    expect(idSet.size).toBe(100)
    expect(slugSet.size).toBe(100)

    for (const q of ARENA_QUESTION_BANK) {
      expect(topicIds.has(q.topicId), `unknown topic "${q.topicId}" on ${q.id}`).toBe(true)
      expect(q.id).toMatch(/^AGX-[A-Z]+-\d{3}$/)
      expect(q.verified).toBe(true)
      expect(q.statement.trim().length).toBeGreaterThan(20)
      expect(q.constraints.length).toBeGreaterThanOrEqual(1)
      expect(q.examples.length).toBeGreaterThanOrEqual(2)
      expect(q.hints.length).toBeGreaterThanOrEqual(2)
      expect(q.editorial.trim().length).toBeGreaterThan(20)
      expect(q.optimalApproach.trim().length).toBeGreaterThan(5)
      expect(q.timeComplexity.trim()).not.toBe('')
      expect(q.spaceComplexity.trim()).not.toBe('')
      expect(q.placementTags.length).toBeGreaterThanOrEqual(1)
      for (const relId of q.relatedIds) {
        expect(idSet.has(relId), `dangling relatedId "${relId}" on ${q.id}`).toBe(true)
      }
    }
  })

  it('covers every one of the 19 stages and matches balanced E/M/H distribution', () => {
    const counts = computeTopicCounts(ARENA_QUESTION_BANK)
    for (const stage of ARENA_TOPICS) {
      expect(counts[stage.id], `stage ${stage.id} has no questions`).toBeGreaterThanOrEqual(2)
    }
    const diff = computeDifficultyCounts(ARENA_QUESTION_BANK)
    expect(diff.easy).toBe(34)
    expect(diff.medium).toBe(47)
    expect(diff.hard).toBe(19)
    expect(diff.easy + diff.medium + diff.hard).toBe(100)
  })
})

describe('filterArenaQuestions', () => {
  it('returns all 100 questions in roadmap order by default', () => {
    const result = filterArenaQuestions(ARENA_QUESTION_BANK, DEFAULT_ARENA_FILTERS)
    expect(result).toHaveLength(100)
    expect(result[0].topicId).toBe('fundamentals')
    expect(result[result.length - 1].topicId).toBe('tries-bits')
  })

  it('filters by topic, difficulty, placement tag, and search query combined', () => {
    const result = filterArenaQuestions(ARENA_QUESTION_BANK, {
      ...DEFAULT_ARENA_FILTERS,
      topicId: 'arrays',
      difficulty: 'medium',
      query: 'rotate',
    })
    expect(result.map((q) => q.id)).toEqual(['AGX-ARR-005'])
  })

  it('supports bookmarks, revision queue, and placement mode filters', () => {
    const progress = {
      'AGX-ARR-001': {
        status: 'solved' as const,
        bookmarked: true,
        needsRevision: false,
        updatedAt: '2026-12-24T00:00:00Z',
      },
      'AGX-STR-004': {
        status: 'attempted' as const,
        bookmarked: false,
        needsRevision: true,
        updatedAt: '2026-12-24T00:00:00Z',
      },
    }
    const statusMap = { 'AGX-ARR-001': 'solved' as const, 'AGX-STR-004': 'attempted' as const }

    const bookmarked = filterArenaQuestions(
      ARENA_QUESTION_BANK,
      { ...DEFAULT_ARENA_FILTERS, mode: 'bookmarks' },
      statusMap,
      progress,
    )
    expect(bookmarked.map((q) => q.id)).toEqual(['AGX-ARR-001'])

    const revision = filterArenaQuestions(
      ARENA_QUESTION_BANK,
      { ...DEFAULT_ARENA_FILTERS, mode: 'revision' },
      statusMap,
      progress,
    )
    expect(revision.map((q) => q.id)).toEqual(['AGX-STR-004'])
  })
})

describe('paginateArenaQuestions & pickDailyChallenge', () => {
  it('paginates and clamps out-of-range pages', () => {
    const page1 = paginateArenaQuestions(ARENA_QUESTION_BANK, 1, 15)
    expect(page1.items).toHaveLength(15)
    expect(page1.totalPages).toBe(7)

    const clampedHigh = paginateArenaQuestions(ARENA_QUESTION_BANK, 99, 15)
    expect(clampedHigh.page).toBe(7)
    expect(clampedHigh.items).toHaveLength(10)
  })

  it('picks a deterministic daily challenge matching student progress level', () => {
    const beginnerPick = pickDailyChallenge(ARENA_QUESTION_BANK, 0, '2026-12-24')
    expect(beginnerPick?.difficulty).toBe('easy')
    expect(findArenaQuestionById(beginnerPick!.id)).toBeDefined()

    const intermediatePick = pickDailyChallenge(ARENA_QUESTION_BANK, 15, '2026-12-24')
    expect(['easy', 'medium']).toContain(intermediatePick?.difficulty)
  })

  it('computes overview counts accurately', () => {
    const overview = computeProgressOverview(
      ARENA_QUESTION_BANK,
      { 'AGX-FND-001': 'solved', 'AGX-ARR-005': 'attempted' },
      false,
    )
    expect(overview.totalQuestions).toBe(100)
    expect(overview.solvedCount).toBe(1)
    expect(overview.attemptedCount).toBe(1)
    expect(overview.notStartedCount).toBe(98)
    expect(overview.completionPercent).toBe(1)
  })
})

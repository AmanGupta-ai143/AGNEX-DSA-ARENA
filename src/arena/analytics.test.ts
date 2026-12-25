import { describe, expect, it } from 'vitest'
import {
  computeActivityHeatmap,
  computeRecentActivity,
  computeRevisionRecommendations,
  computeStageCompletion,
  computeStreaks,
} from './analytics.ts'
import { ARENA_QUESTION_BANK } from './questions.ts'
import { ARENA_TOPICS } from './topics.ts'
import type { ArenaAttemptRecord, ArenaProgressMap } from './types.ts'

describe('Phase 7 Arena analytics helpers', () => {
  it('computes 84-day activity heatmap and streak counts from real data', () => {
    const today = new Date('2026-12-25T12:00:00')
    const progress: ArenaProgressMap = {
      'AGX-ARR-001': {
        status: 'solved',
        bookmarked: false,
        needsRevision: false,
        updatedAt: '2026-12-25T10:00:00',
      },
      'AGX-ARR-002': {
        status: 'attempted',
        bookmarked: true,
        needsRevision: true,
        updatedAt: '2026-12-24T10:00:00',
      },
    }
    const attempts: ArenaAttemptRecord[] = []

    const heatmap = computeActivityHeatmap(progress, attempts, 84, today)
    expect(heatmap).toHaveLength(84)
    expect(heatmap.at(-1)?.count).toBe(1)
    expect(heatmap.at(-2)?.count).toBe(1)

    const streaks = computeStreaks(progress, attempts, today)
    expect(streaks.currentStreak).toBe(2)
    expect(streaks.longestStreak).toBe(2)
    expect(streaks.activeDaysTotal).toBe(2)
  })

  it('returns empty streaks and recommendations when no progress exists', () => {
    const streaks = computeStreaks({}, [], new Date('2026-12-25T12:00:00'))
    expect(streaks).toEqual({ currentStreak: 0, longestStreak: 0, activeDaysTotal: 0 })
    expect(computeRevisionRecommendations(ARENA_QUESTION_BANK, {}, 5)).toEqual([])
    expect(computeRecentActivity({}, [], 5)).toEqual([])
  })

  it('prioritizes revision-flagged, then attempted, then bookmarked unsolved questions', () => {
    const progress: ArenaProgressMap = {
      'AGX-FND-001': {
        status: 'not_started',
        bookmarked: true,
        needsRevision: false,
        updatedAt: '2026-12-25T09:00:00',
      },
      'AGX-ARR-001': {
        status: 'attempted',
        bookmarked: false,
        needsRevision: false,
        updatedAt: '2026-12-25T09:05:00',
      },
      'AGX-STR-001': {
        status: 'solved',
        bookmarked: false,
        needsRevision: true,
        updatedAt: '2026-12-25T09:10:00',
      },
    }

    const recs = computeRevisionRecommendations(ARENA_QUESTION_BANK, progress, 5)
    expect(recs.map((r) => r.question.id)).toEqual(['AGX-STR-001', 'AGX-ARR-001', 'AGX-FND-001'])
  })

  it('computes stage completion accurately across all 19 stages', () => {
    const stats = computeStageCompletion(ARENA_TOPICS, ARENA_QUESTION_BANK, {
      'AGX-FND-001': 'solved',
    })
    expect(stats).toHaveLength(19)
    expect(stats[0].solved).toBe(1)
    expect(stats[0].total).toBeGreaterThan(0)
  })
})

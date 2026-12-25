import { describe, expect, it } from 'vitest'
import {
  ARENA_DIFFICULTIES,
  ARENA_NAV_ITEMS,
  ARENA_ROADMAP_STAGES,
  ARENA_TOPICS,
  TOTAL_PLANNED_QUESTIONS,
  TOTAL_PUBLISHED_QUESTIONS,
  getStageQuestionCount,
  getTopicById,
} from './arenaData.ts'

describe('AGNEX DSA Arena Phase 2 metadata', () => {
  it('defines 9 unique arena navigation items', () => {
    expect(ARENA_NAV_ITEMS).toHaveLength(9)
    expect(new Set(ARENA_NAV_ITEMS.map((i) => i.id)).size).toBe(9)
    expect(new Set(ARENA_NAV_ITEMS.map((i) => i.to)).size).toBe(9)
  })

  it('defines 18 unique topic categories with zero published mock questions', () => {
    expect(ARENA_TOPICS).toHaveLength(18)
    expect(new Set(ARENA_TOPICS.map((t) => t.id)).size).toBe(18)
    expect(new Set(ARENA_TOPICS.map((t) => t.categoryNumber)).size).toBe(18)
    expect(TOTAL_PUBLISHED_QUESTIONS).toBe(0)
    expect(TOTAL_PLANNED_QUESTIONS).toBe(
      ARENA_TOPICS.reduce((sum, topic) => sum + topic.plannedCount, 0),
    )
  })

  it('maps all 12 roadmap stages to valid topics covering every category', () => {
    expect(ARENA_ROADMAP_STAGES).toHaveLength(12)
    const covered = new Set<string>()
    for (const stage of ARENA_ROADMAP_STAGES) {
      expect(stage.topicIds.length).toBeGreaterThan(0)
      for (const topicId of stage.topicIds) {
        expect(getTopicById(topicId), `missing topic ${topicId}`).toBeDefined()
        covered.add(topicId)
      }
      expect(getStageQuestionCount(stage)).toBeGreaterThan(0)
    }
    expect(covered.size).toBe(ARENA_TOPICS.length)
  })

  it('defines easy, medium, and hard difficulty tracks', () => {
    expect(ARENA_DIFFICULTIES.map((d) => d.id)).toEqual(['easy', 'medium', 'hard'])
  })
})

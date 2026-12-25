import { describe, expect, it } from 'vitest'
import type { ArenaStudentProgress } from '../types.ts'
import { PUBLIC_ARENA_QUESTIONS } from './publicQuestions.ts'
import {
  DEFAULT_ARENA_FILTERS,
  filterPublicQuestions,
  findPublicQuestionBySlug,
  getPublishedCountByDifficulty,
  getPublishedCountByTopic,
  getUniqueTags,
} from './questionFilters.ts'
import { getTopicById } from '../arenaData.ts'

const FORBIDDEN_PRIVATE_KEYS = [
  'hiddenTestCases',
  'testCases',
  'referenceSolutions',
  'referenceSolution',
  'answerKey',
  'hints',
  'editorial',
]

describe('Phase 3 public question bank & security boundary', () => {
  it('uses unique ids, unique slugs, valid topicIds, and at least 2 examples per question', () => {
    expect(PUBLIC_ARENA_QUESTIONS.length).toBeGreaterThanOrEqual(1)
    expect(new Set(PUBLIC_ARENA_QUESTIONS.map((q) => q.id)).size).toBe(
      PUBLIC_ARENA_QUESTIONS.length,
    )
    expect(new Set(PUBLIC_ARENA_QUESTIONS.map((q) => q.slug)).size).toBe(
      PUBLIC_ARENA_QUESTIONS.length,
    )

    for (const q of PUBLIC_ARENA_QUESTIONS) {
      expect(getTopicById(q.topicId), `unknown topicId ${q.topicId}`).toBeDefined()
      expect(q.examples.length).toBeGreaterThanOrEqual(2)
      expect(q.constraints.length).toBeGreaterThanOrEqual(1)
      expect(q.supportedLanguages).toEqual(['Java', 'C++', 'Python'])
      for (const lang of q.supportedLanguages) {
        expect(q.starterCode[lang].trim().length).toBeGreaterThan(0)
      }
    }
  })

  it('never leaks private keys (hidden test cases, solutions, hints, editorials) in public data', () => {
    for (const q of PUBLIC_ARENA_QUESTIONS) {
      const keys = Object.keys(q)
      for (const forbidden of FORBIDDEN_PRIVATE_KEYS) {
        expect(keys, `forbidden private key "${forbidden}" on ${q.id}`).not.toContain(forbidden)
      }
    }
  })

  it('filters by query, topic, difficulty, language, and tag', () => {
    expect(filterPublicQuestions(PUBLIC_ARENA_QUESTIONS, DEFAULT_ARENA_FILTERS)).toHaveLength(
      PUBLIC_ARENA_QUESTIONS.length,
    )
    expect(
      filterPublicQuestions(PUBLIC_ARENA_QUESTIONS, {
        ...DEFAULT_ARENA_FILTERS,
        query: 'agx-arr-001',
      }),
    ).toHaveLength(1)
    expect(
      filterPublicQuestions(PUBLIC_ARENA_QUESTIONS, {
        ...DEFAULT_ARENA_FILTERS,
        topicId: 'arrays',
      }),
    ).toHaveLength(getPublishedCountByTopic('arrays'))
    expect(
      filterPublicQuestions(PUBLIC_ARENA_QUESTIONS, {
        ...DEFAULT_ARENA_FILTERS,
        difficulty: 'medium',
      }),
    ).toHaveLength(getPublishedCountByDifficulty('medium'))
    expect(
      filterPublicQuestions(PUBLIC_ARENA_QUESTIONS, {
        ...DEFAULT_ARENA_FILTERS,
        tag: 'binary-search',
      }).map((q) => q.slug),
    ).toEqual(['implement-binary-search'])
  })

  it('filters honestly by status and bookmarks using provided progress map', () => {
    expect(
      filterPublicQuestions(PUBLIC_ARENA_QUESTIONS, {
        ...DEFAULT_ARENA_FILTERS,
        status: 'solved',
      }),
    ).toHaveLength(0)

    const progress = new Map<string, ArenaStudentProgress>([
      [
        'AGX-ARR-001',
        {
          questionId: 'AGX-ARR-001',
          status: 'solved',
          completionSource: 'manual',
          bookmarked: true,
          updatedAt: '2026-12-24T00:00:00Z',
        },
      ],
    ])

    expect(
      filterPublicQuestions(
        PUBLIC_ARENA_QUESTIONS,
        { ...DEFAULT_ARENA_FILTERS, status: 'solved', bookmarkedOnly: true },
        progress,
      ).map((q) => q.id),
    ).toEqual(['AGX-ARR-001'])
  })

  it('supports slug lookup and sorted unique tag extraction', () => {
    expect(findPublicQuestionBySlug('climbing-stairs')?.id).toBe('AGX-DP-001')
    expect(findPublicQuestionBySlug('does-not-exist')).toBeUndefined()
    const tags = getUniqueTags()
    expect(tags).toEqual([...tags].sort())
    expect(tags).toContain('arrays')
  })
})

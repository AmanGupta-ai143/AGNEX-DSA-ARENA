import { describe, expect, it } from 'vitest'
import { draftToPublicQuestion, validateAdminQuestion } from './questionValidator.ts'

describe('Phase 9 Admin question validator', () => {
  it('rejects invalid IDs, slugs, and short statements', () => {
    const errors = validateAdminQuestion({
      id: 'bad-id',
      slug: 'Bad Slug!',
      title: 'Hi',
      topicId: 'unknown',
      difficulty: 'easy',
      statement: 'too short',
      inputFormat: '',
      outputFormat: '',
      constraintsText: '',
      sampleInput: '',
      sampleOutput: '',
      sampleExplanation: '',
      hintsText: '',
      editorial: 'short',
      optimalApproach: '',
      timeComplexity: '',
      spaceComplexity: '',
      published: false,
    })
    expect(errors.length).toBeGreaterThanOrEqual(6)
  })

  it('converts a valid draft into an ArenaPublicQuestion', () => {
    const draft = {
      id: 'AGX-ARR-099',
      slug: 'valid-sample-problem',
      title: 'Valid Sample Problem',
      topicId: 'arrays',
      difficulty: 'easy' as const,
      statement: 'Given an array of integers, return the sum of all positive elements.',
      inputFormat: 'Integer array nums.',
      outputFormat: 'Single integer sum.',
      constraintsText: '1 <= n <= 10^5',
      sampleInput: 'nums = [1, -2, 3]',
      sampleOutput: '4',
      sampleExplanation: '1 + 3 = 4.',
      hintsText: 'Filter positive numbers.',
      editorial: 'Iterate through the array and add every element greater than zero.',
      optimalApproach: 'Single-pass linear scan.',
      timeComplexity: 'O(n)',
      spaceComplexity: 'O(1)',
      published: true,
    }
    expect(validateAdminQuestion(draft)).toEqual([])
    const q = draftToPublicQuestion(draft)
    expect(q.id).toBe('AGX-ARR-099')
    expect(q.verified).toBe(true)
  })
})

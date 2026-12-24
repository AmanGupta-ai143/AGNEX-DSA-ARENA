import { describe, expect, it } from 'vitest'
import { SHEETS } from '../data/sheets.ts'
import { getTopicQuestions } from '../data/questions.ts'
import { DEFAULT_QUESTION_FILTERS, filterQuestions, toggleId } from './questionFilters.ts'
import { getTopicQuestionCount } from './sheetStats.ts'

const topic = SHEETS.find((s) => s.id === 'agnex-custom')!.topics.find((t) => t.id === 'arrays')!
const questions = getTopicQuestions('agnex-custom', topic)
const done = new Set([questions[0].id, questions[6].id])
const marked = new Set([questions[6].id, questions[7].id])
const count = (o: object) =>
  filterQuestions(questions, { ...DEFAULT_QUESTION_FILTERS, ...o }, done, marked).length

describe('filterQuestions', () => {
  it('filters by difficulty, status and bookmark, and combines them', () => {
    expect(count({})).toBe(10)
    expect(count({ difficulty: 'easy' })).toBe(6)
    expect(count({ difficulty: 'hard' })).toBe(0)
    expect(count({ status: 'completed' })).toBe(2)
    expect(count({ status: 'pending' })).toBe(8)
    expect(count({ bookmarkedOnly: true })).toBe(2)
    expect(count({ bookmarkedOnly: true, status: 'completed' })).toBe(1)
  })
})

describe('toggleId', () => {
  it('adds or removes without mutating the original', () => {
    const empty = new Set<string>()
    const one = toggleId(empty, 'x')
    expect(one.has('x')).toBe(true)
    expect(empty.has('x')).toBe(false)
    expect(toggleId(one, 'x').has('x')).toBe(false)
  })
})

describe('question data', () => {
  it('generates exactly as many questions as every topic says, per difficulty', () => {
    for (const sheet of SHEETS) {
      for (const t of sheet.topics) {
        const list = getTopicQuestions(sheet.id, t)
        expect(list).toHaveLength(getTopicQuestionCount(t))
        for (const level of ['easy', 'medium', 'hard'] as const) {
          expect(list.filter((q) => q.difficulty === level)).toHaveLength(t.difficulty[level])
        }
        expect(new Set(list.map((q) => q.id)).size).toBe(list.length)
      }
    }
  })
})

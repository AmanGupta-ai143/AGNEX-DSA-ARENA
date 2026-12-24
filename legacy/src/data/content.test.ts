import { describe, expect, it } from 'vitest'
import { CURATED_QUESTIONS } from './curatedQuestions.ts'
import { SHEETS } from './sheets.ts'
import { getTopicQuestions } from './questions.ts'
import { getSafeQuestionUrl } from '../utils/safeUrl.ts'
import { getSheetStats, getTopicQuestionCount } from '../utils/sheetStats.ts'

const PLATFORM_HOSTS: Record<string, string> = {
  leetcode: 'leetcode.com',
  geeksforgeeks: 'www.geeksforgeeks.org',
}

describe('curated content file', () => {
  const entries = Object.entries(CURATED_QUESTIONS)

  it('only refers to sheets and topics that exist', () => {
    for (const [key] of entries) {
      const [sheetId, topicId] = key.split('/')
      const sheet = SHEETS.find((s) => s.id === sheetId)
      expect(sheet, `unknown sheet in "${key}"`).toBeDefined()
      expect(sheet!.topics.some((t) => t.id === topicId), `unknown topic in "${key}"`).toBe(true)
    }
  })

  it.each(entries)('%s has valid, safe, non-duplicate questions', (key, questions) => {
    expect(questions.length, `${key} is empty`).toBeGreaterThan(0)
    const seenTitles = new Set<string>()
    const seenUrls = new Set<string>()
    for (const q of questions) {
      expect(q.title.trim(), `${key}: empty title`).not.toBe('')
      expect(['easy', 'medium', 'hard'], `${key}/${q.title}: bad difficulty`).toContain(q.difficulty)
      expect(Object.keys(PLATFORM_HOSTS), `${key}/${q.title}: bad platform`).toContain(q.platform)
      const safe = getSafeQuestionUrl(q.url)
      expect(safe, `${key}/${q.title}: URL rejected by the safety check`).not.toBeNull()
      expect(new URL(safe!).hostname, `${key}/${q.title}: URL host does not match platform`).toBe(
        PLATFORM_HOSTS[q.platform],
      )
      expect(seenTitles.has(q.title), `${key}: duplicate title "${q.title}"`).toBe(false)
      expect(seenUrls.has(q.url), `${key}: duplicate link for "${q.title}"`).toBe(false)
      seenTitles.add(q.title)
      seenUrls.add(q.url)
    }
  })

  it('drives the topic counts shown on sheet pages', () => {
    for (const sheet of SHEETS) {
      for (const topic of sheet.topics) {
        expect(getTopicQuestions(sheet.id, topic)).toHaveLength(getTopicQuestionCount(topic))
      }
    }
    expect(getSheetStats(SHEETS.find((s) => s.id === 'agnex-custom')!).total).toBe(55)
  })
})

describe('sheet catalog', () => {
  it('has unique sheet ids and unique topic ids within each sheet', () => {
    expect(new Set(SHEETS.map((s) => s.id)).size).toBe(SHEETS.length)
    for (const sheet of SHEETS) {
      expect(new Set(sheet.topics.map((t) => t.id)).size).toBe(sheet.topics.length)
    }
  })
})

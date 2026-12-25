import { describe, expect, it } from 'vitest'
import { makeExcerpt, normalizeNote, NOTE_MAX_LENGTH } from './notes.ts'

describe('normalizeNote', () => {
  it('trims and normalises line endings', () => {
    expect(normalizeNote('  hello\r\nworld  \r')).toBe('hello\nworld')
  })
  it('returns null for empty or whitespace-only notes (meaning: delete)', () => {
    expect(normalizeNote('')).toBeNull()
    expect(normalizeNote(' \n\t ')).toBeNull()
  })
  it('never returns more than the maximum length', () => {
    expect(normalizeNote('a'.repeat(NOTE_MAX_LENGTH + 50))).toHaveLength(NOTE_MAX_LENGTH)
  })
  it('keeps markup as plain text (it is escaped when displayed)', () => {
    expect(normalizeNote('<img src=x onerror=alert(1)>')).toBe('<img src=x onerror=alert(1)>')
  })
})

describe('makeExcerpt', () => {
  it('flattens whitespace and leaves short text alone', () => {
    expect(makeExcerpt('two\n\n  lines')).toBe('two lines')
  })
  it('shortens long text with an ellipsis within the limit', () => {
    const excerpt = makeExcerpt('word '.repeat(100), 30)
    expect(excerpt.length).toBeLessThanOrEqual(30)
    expect(excerpt.endsWith('…')).toBe(true)
  })
})

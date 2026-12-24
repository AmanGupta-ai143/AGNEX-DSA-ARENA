import { describe, expect, it } from 'vitest'
import { DEFAULT_EDITOR_PREFS, EDITOR_THEMES, readEditorPrefs } from './editorPrefs.ts'
import { tokenizeCode } from './syntaxHighlighter.ts'

describe('syntaxHighlighter', () => {
  it('highlights JavaScript keywords, strings, numbers, comments, and functions', () => {
    const sample = `// note\nfunction solve(n) { const msg = "ok"; return n + 42; }`
    const tokens = tokenizeCode(sample, 'javascript')
    expect(tokens.some((t) => t.type === 'comment' && t.value === '// note')).toBe(true)
    expect(tokens.some((t) => t.type === 'keyword' && t.value === 'function')).toBe(true)
    expect(tokens.some((t) => t.type === 'function' && t.value === 'solve')).toBe(true)
    expect(tokens.some((t) => t.type === 'string' && t.value === '"ok"')).toBe(true)
    expect(tokens.some((t) => t.type === 'number' && t.value === '42')).toBe(true)
    expect(tokens.map((t) => t.value).join('')).toBe(sample)
  })

  it('highlights Python comments, triple-quoted strings, and keywords', () => {
    const sample = `# header\ndef run():\n    """doc"""\n    return True`
    const tokens = tokenizeCode(sample, 'python')
    expect(tokens.some((t) => t.type === 'comment' && t.value === '# header')).toBe(true)
    expect(tokens.some((t) => t.type === 'keyword' && t.value === 'def')).toBe(true)
    expect(tokens.some((t) => t.type === 'string' && t.value === '"""doc"""')).toBe(true)
    expect(tokens.some((t) => t.type === 'keyword' && t.value === 'True')).toBe(true)
    expect(tokens.map((t) => t.value).join('')).toBe(sample)
  })

  it('highlights C++ preprocessor directives and STL types', () => {
    const sample = `#include <vector>\nvector<int> a;`
    const tokens = tokenizeCode(sample, 'cpp')
    expect(tokens.some((t) => t.type === 'preprocessor' && t.value.startsWith('#include'))).toBe(
      true,
    )
    expect(tokens.some((t) => t.type === 'type' && t.value === 'vector')).toBe(true)
    expect(tokens.some((t) => t.type === 'keyword' && t.value === 'int')).toBe(true)
    expect(tokens.map((t) => t.value).join('')).toBe(sample)
  })

  it('highlights Java classes, keywords, and block comments', () => {
    const sample = `/* intro */\npublic class Solution { HashMap<Integer, Integer> m; }`
    const tokens = tokenizeCode(sample, 'java')
    expect(tokens.some((t) => t.type === 'comment' && t.value === '/* intro */')).toBe(true)
    expect(tokens.some((t) => t.type === 'keyword' && t.value === 'public')).toBe(true)
    expect(tokens.some((t) => t.type === 'type' && t.value === 'HashMap')).toBe(true)
    expect(tokens.map((t) => t.value).join('')).toBe(sample)
  })
})

describe('editorPrefs', () => {
  it('provides valid default preferences and theme options', () => {
    expect(EDITOR_THEMES.length).toBeGreaterThanOrEqual(4)
    expect(readEditorPrefs()).toEqual(DEFAULT_EDITOR_PREFS)
  })
})

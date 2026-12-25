import { beforeEach, describe, expect, it, vi } from 'vitest'
import { DEFAULT_THEME, getSavedTheme, saveTheme } from './theme.ts'

function createStorageMock() {
  const store = new Map<string, string>()
  return {
    getItem: (key: string) => store.get(key) ?? null,
    setItem: (key: string, value: string) => {
      store.set(key, value)
    },
    removeItem: (key: string) => {
      store.delete(key)
    },
    clear: () => {
      store.clear()
    },
  }
}

describe('theme default behavior', () => {
  const storage = createStorageMock()

  beforeEach(() => {
    storage.clear()
    vi.stubGlobal('localStorage', storage)
  })

  it('defaults to dark mode when nothing is saved', () => {
    expect(DEFAULT_THEME).toBe('dark')
    expect(getSavedTheme()).toBe('dark')
  })

  it('ignores and clears a stale legacy light-mode entry', () => {
    storage.setItem('agnex-theme', 'light')
    expect(getSavedTheme()).toBe('dark')
    expect(storage.getItem('agnex-theme')).toBeNull()
  })

  it('respects an explicit light-mode toggle saved under the current key', () => {
    saveTheme('light')
    expect(getSavedTheme()).toBe('light')
    saveTheme('dark')
    expect(getSavedTheme()).toBe('dark')
  })
})

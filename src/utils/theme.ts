export type Theme = 'dark' | 'light'

export const DEFAULT_THEME: Theme = 'dark'

const STORAGE_KEY = 'agnex-theme-v2'
const LEGACY_STORAGE_KEY = 'agnex-theme'

export function getSavedTheme(): Theme {
  try {
    // Drop any stale pre-Arena value so browsers land on dark mode by default.
    if (localStorage.getItem(LEGACY_STORAGE_KEY) !== null) {
      localStorage.removeItem(LEGACY_STORAGE_KEY)
    }
    return localStorage.getItem(STORAGE_KEY) === 'light' ? 'light' : DEFAULT_THEME
  } catch {
    return DEFAULT_THEME
  }
}

export function applyTheme(theme: Theme) {
  document.documentElement.dataset.theme = theme
  document
    .querySelector('meta[name="color-scheme"]')
    ?.setAttribute('content', theme)
  document
    .querySelector('meta[name="theme-color"]')
    ?.setAttribute('content', theme === 'light' ? '#f6f7fc' : '#070a14')
}

export function saveTheme(theme: Theme) {
  try {
    localStorage.setItem(STORAGE_KEY, theme)
  } catch {
    // Storage can be blocked; the theme still works until the page reloads.
  }
}

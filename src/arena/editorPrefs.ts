import type { EditorLanguage } from './starterCode.ts'

export type EditorThemeId = 'auto' | 'agnex-dark' | 'midnight-cyan' | 'clean-light'

export interface EditorThemeOption {
  id: EditorThemeId
  label: string
}

export const EDITOR_THEMES: readonly EditorThemeOption[] = [
  { id: 'auto', label: 'Match Site' },
  { id: 'agnex-dark', label: 'AGNEX Dark' },
  { id: 'midnight-cyan', label: 'Midnight Cyan' },
  { id: 'clean-light', label: 'Clean Light' },
] as const

export interface ArenaEditorPrefs {
  language: EditorLanguage
  theme: EditorThemeId
  fontSize: number
  wordWrap: boolean
}

export const DEFAULT_EDITOR_PREFS: ArenaEditorPrefs = {
  language: 'javascript',
  theme: 'auto',
  fontSize: 14,
  wordWrap: false,
}

const PREFS_KEY = 'agnex-arena-editor-prefs-v1'
const VALID_LANGS = new Set<EditorLanguage>(['java', 'cpp', 'python', 'javascript'])
const VALID_THEMES = new Set<EditorThemeId>(['auto', 'agnex-dark', 'midnight-cyan', 'clean-light'])

export function readEditorPrefs(): ArenaEditorPrefs {
  if (typeof window === 'undefined') return DEFAULT_EDITOR_PREFS
  try {
    const raw = window.localStorage.getItem(PREFS_KEY)
    if (!raw) return DEFAULT_EDITOR_PREFS
    const parsed = JSON.parse(raw) as Partial<ArenaEditorPrefs>
    const language = parsed.language && VALID_LANGS.has(parsed.language)
      ? parsed.language
      : DEFAULT_EDITOR_PREFS.language
    const theme = parsed.theme && VALID_THEMES.has(parsed.theme)
      ? parsed.theme
      : DEFAULT_EDITOR_PREFS.theme
    const fontSize =
      typeof parsed.fontSize === 'number' && Number.isFinite(parsed.fontSize)
        ? Math.min(20, Math.max(12, Math.round(parsed.fontSize)))
        : DEFAULT_EDITOR_PREFS.fontSize
    const wordWrap = typeof parsed.wordWrap === 'boolean' ? parsed.wordWrap : false
    return { language, theme, fontSize, wordWrap }
  } catch {
    return DEFAULT_EDITOR_PREFS
  }
}

export function writeEditorPrefs(prefs: ArenaEditorPrefs): void {
  if (typeof window === 'undefined') return
  try {
    window.localStorage.setItem(PREFS_KEY, JSON.stringify(prefs))
  } catch {
    // Ignore storage quota errors in restricted modes.
  }
}

import {
  useMemo,
  useRef,
  useState,
  type KeyboardEvent as ReactKeyboardEvent,
  type SyntheticEvent,
} from 'react'
import { EDITOR_THEMES, type EditorThemeId } from '../../arena/editorPrefs.ts'
import { EDITOR_LANGUAGES, type EditorLanguage } from '../../arena/starterCode.ts'
import { tokenizeCode } from '../../arena/syntaxHighlighter.ts'

interface ArenaCodeEditorProps {
  code: string
  language: EditorLanguage
  theme: EditorThemeId
  fontSize: number
  wordWrap: boolean
  isDirty: boolean
  onCodeChange: (nextCode: string) => void
  onLanguageChange: (nextLanguage: EditorLanguage) => void
  onThemeChange: (nextTheme: EditorThemeId) => void
  onFontSizeChange: (nextSize: number) => void
  onWordWrapChange: (nextWrap: boolean) => void
  onReset: () => void
  onStatusMessage: (message: string) => void
}

function getCursorPosition(text: string, selectionStart: number): { line: number; col: number } {
  const before = text.slice(0, selectionStart)
  const lines = before.split('\n')
  return {
    line: lines.length,
    col: (lines[lines.length - 1]?.length ?? 0) + 1,
  }
}

/**
 * Multi-language syntax-highlighted code editor with zero external runtime
 * dependencies (CSP-safe, offline-ready, no eval or web workers).
 *
 * Uses a synchronized highlighted <pre> overlay beneath a transparent <textarea>
 * so native selection, copy/paste, undo/redo, IME, and mobile keyboards all work.
 */
function ArenaCodeEditor({
  code,
  language,
  theme,
  fontSize,
  wordWrap,
  isDirty,
  onCodeChange,
  onLanguageChange,
  onThemeChange,
  onFontSizeChange,
  onWordWrapChange,
  onReset,
  onStatusMessage,
}: ArenaCodeEditorProps) {
  const [cursor, setCursor] = useState({ line: 1, col: 1 })
  const [copyState, setCopyState] = useState<'idle' | 'copied'>('idle')
  const [undoResetCode, setUndoResetCode] = useState<string | null>(null)

  const preRef = useRef<HTMLPreElement | null>(null)
  const gutterRef = useRef<HTMLDivElement | null>(null)
  const textareaRef = useRef<HTMLTextAreaElement | null>(null)

  const tokens = useMemo(() => tokenizeCode(code, language), [code, language])
  const lineCount = useMemo(() => Math.max(code.split('\n').length, 1), [code])
  const indentUnit = language === 'javascript' ? '  ' : '    '

  function syncScroll() {
    const ta = textareaRef.current
    if (!ta) return
    if (preRef.current) {
      preRef.current.scrollTop = ta.scrollTop
      preRef.current.scrollLeft = ta.scrollLeft
    }
    if (gutterRef.current) {
      gutterRef.current.scrollTop = ta.scrollTop
    }
  }

  function updateCursor(event: SyntheticEvent<HTMLTextAreaElement>) {
    const ta = event.currentTarget
    setCursor(getCursorPosition(ta.value, ta.selectionStart))
  }

  function handleKeyDown(event: ReactKeyboardEvent<HTMLTextAreaElement>) {
    const ta = event.currentTarget
    const start = ta.selectionStart
    const end = ta.selectionEnd

    // Tab / Shift+Tab indentation
    if (event.key === 'Tab') {
      event.preventDefault()
      if (event.shiftKey) {
        const lineStart = code.lastIndexOf('\n', start - 1) + 1
        const slice = code.slice(lineStart, end)
        if (slice.startsWith(indentUnit)) {
          const updated = code.slice(0, lineStart) + code.slice(lineStart + indentUnit.length)
          onCodeChange(updated)
          const nextPos = Math.max(lineStart, start - indentUnit.length)
          requestAnimationFrame(() => {
            ta.selectionStart = nextPos
            ta.selectionEnd = nextPos
            setCursor(getCursorPosition(updated, nextPos))
          })
        }
        return
      }
      const updated = code.slice(0, start) + indentUnit + code.slice(end)
      onCodeChange(updated)
      const nextPos = start + indentUnit.length
      requestAnimationFrame(() => {
        ta.selectionStart = nextPos
        ta.selectionEnd = nextPos
        setCursor(getCursorPosition(updated, nextPos))
      })
      return
    }

    // Auto-indent on Enter
    if (event.key === 'Enter' && !event.ctrlKey && !event.metaKey) {
      const lineStart = code.lastIndexOf('\n', start - 1) + 1
      const currentLine = code.slice(lineStart, start)
      const leadingMatch = /^[\t ]*/.exec(currentLine)
      const baseIndent = leadingMatch ? leadingMatch[0] : ''
      const trimmedEnd = currentLine.trimEnd()
      const extra =
        trimmedEnd.endsWith('{') || (language === 'python' && trimmedEnd.endsWith(':'))
          ? indentUnit
          : ''
      if (baseIndent || extra) {
        event.preventDefault()
        const insertion = `\n${baseIndent}${extra}`
        const updated = code.slice(0, start) + insertion + code.slice(end)
        const nextPos = start + insertion.length
        onCodeChange(updated)
        requestAnimationFrame(() => {
          ta.selectionStart = nextPos
          ta.selectionEnd = nextPos
          setCursor(getCursorPosition(updated, nextPos))
          syncScroll()
        })
      }
    }
  }

  function handleResetClick() {
    if (isDirty) {
      setUndoResetCode(code)
    }
    onReset()
    onStatusMessage('Code reset to the original starter template. Use Undo Reset if needed.')
  }

  function handleUndoReset() {
    if (undoResetCode === null) return
    onCodeChange(undoResetCode)
    setUndoResetCode(null)
    onStatusMessage('Restored your previous code draft.')
  }

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(code)
      setCopyState('copied')
      setTimeout(() => setCopyState('idle'), 1600)
    } catch {
      onStatusMessage('Clipboard access was unavailable. Select and copy manually.')
    }
  }

  return (
    <div className="ide-editor-shell" data-editor-theme={theme}>
      <div className="ide-toolbar">
        <div className="ide-toolbar__left">
          <label className="ide-lang-select">
            <span className="arena-sr-only">Select programming language</span>
            <select
              className="arena-select"
              value={language}
              onChange={(event) => {
                setUndoResetCode(null)
                onLanguageChange(event.target.value as EditorLanguage)
              }}
            >
              {EDITOR_LANGUAGES.map((lang) => (
                <option key={lang.id} value={lang.id}>
                  {lang.label}
                </option>
              ))}
            </select>
          </label>

          <label className="ide-theme-select">
            <span className="arena-sr-only">Select editor theme</span>
            <select
              className="arena-select"
              value={theme}
              onChange={(event) => onThemeChange(event.target.value as EditorThemeId)}
            >
              {EDITOR_THEMES.map((option) => (
                <option key={option.id} value={option.id}>
                  {option.label}
                </option>
              ))}
            </select>
          </label>
        </div>

        <div className="ide-toolbar__right">
          <button
            type="button"
            className={`arena-icon-btn${wordWrap ? ' is-active' : ''}`}
            aria-pressed={wordWrap}
            title="Toggle line wrap"
            onClick={() => onWordWrapChange(!wordWrap)}
          >
            Wrap
          </button>

          <div className="ide-font-controls" aria-label="Editor font size">
            <button
              type="button"
              className="arena-icon-btn"
              aria-label="Decrease font size"
              onClick={() => onFontSizeChange(Math.max(12, fontSize - 1))}
            >
              A-
            </button>
            <span className="arena-mono ide-font-val">{fontSize}px</span>
            <button
              type="button"
              className="arena-icon-btn"
              aria-label="Increase font size"
              onClick={() => onFontSizeChange(Math.min(20, fontSize + 1))}
            >
              A+
            </button>
          </div>

          {undoResetCode !== null && (
            <button type="button" className="arena-icon-btn is-revision" onClick={handleUndoReset}>
              Undo Reset
            </button>
          )}

          <button type="button" className="arena-icon-btn" onClick={handleResetClick}>
            Reset
          </button>
          <button type="button" className="arena-icon-btn" onClick={() => void handleCopy()}>
            {copyState === 'copied' ? 'Copied!' : 'Copy'}
          </button>
        </div>
      </div>

      <div
        className={`ide-editor-wrap${wordWrap ? ' is-wrap' : ''}`}
        style={{ fontSize: `${fontSize}px` }}
      >
        <div ref={gutterRef} className="ide-gutter arena-mono" aria-hidden="true">
          {Array.from({ length: lineCount }, (_, idx) => (
            <span
              key={idx}
              className={idx + 1 === cursor.line ? 'ide-gutter__line is-current' : 'ide-gutter__line'}
            >
              {idx + 1}
            </span>
          ))}
        </div>

        <div className="ide-code-stage">
          <pre
            ref={preRef}
            className="ide-highlight-layer arena-mono"
            aria-hidden="true"
          >
            {tokens.map((token, idx) =>
              token.type === 'plain' ? (
                <span key={idx}>{token.value}</span>
              ) : (
                <span key={idx} className={`tok-${token.type}`}>
                  {token.value}
                </span>
              ),
            )}
            {'\n'}
          </pre>

          <textarea
            ref={textareaRef}
            className="ide-textarea ide-textarea--overlay arena-mono"
            spellCheck={false}
            autoCapitalize="off"
            autoComplete="off"
            autoCorrect="off"
            aria-label={`Code editor (${language})`}
            value={code}
            onChange={(event) => {
              setUndoResetCode(null)
              onCodeChange(event.target.value)
              updateCursor(event)
            }}
            onKeyDown={handleKeyDown}
            onClick={updateCursor}
            onKeyUp={updateCursor}
            onSelect={updateCursor}
            onScroll={syncScroll}
          />
        </div>
      </div>

      <div className="ide-statusbar arena-mono">
        <span>
          Ln {cursor.line}, Col {cursor.col}
        </span>
        <span>
          {lineCount} {lineCount === 1 ? 'line' : 'lines'} · {code.length} chars
        </span>
        <span className={isDirty ? 'ide-saved-pill is-draft' : 'ide-saved-pill'}>
          {isDirty ? 'Draft saved locally' : 'Starter template'}
        </span>
      </div>
    </div>
  )
}

export default ArenaCodeEditor

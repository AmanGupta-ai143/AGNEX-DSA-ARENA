import { useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent } from 'react'
import { Link, useParams } from 'react-router-dom'
import { useDocumentTitle } from '../../hooks/useDocumentTitle.ts'
import '../arena.css'
import '../problemSolver.css'
import { getTopicById } from '../arenaData.ts'
import ArenaDemoNotice from '../components/ArenaDemoNotice.tsx'
import { findPublicQuestionBySlug } from '../data/questionFilters.ts'
import type { ArenaLanguage } from '../types.ts'

type ProblemLeftTab = 'description' | 'hints' | 'editorial'
type MobilePane = 'problem' | 'code'
type ConsoleTab = 'cases' | 'output'

const MIN_SPLIT = 32
const MAX_SPLIT = 68

function clampSplit(percent: number): number {
  return Math.min(MAX_SPLIT, Math.max(MIN_SPLIT, percent))
}

function ArenaProblemPage() {
  const { slug } = useParams<{ slug: string }>()
  const question = slug ? findPublicQuestionBySlug(slug) : undefined

  useDocumentTitle(
    question ? `${question.title} | AGNEX DSA Arena` : 'Problem Not Found | AGNEX DSA Arena',
  )

  const [mobilePane, setMobilePane] = useState<MobilePane>('problem')
  const [leftTab, setLeftTab] = useState<ProblemLeftTab>('description')
  const [consoleTab, setConsoleTab] = useState<ConsoleTab>('cases')
  const [language, setLanguage] = useState<ArenaLanguage>('Java')
  const [drafts, setDrafts] = useState<Partial<Record<ArenaLanguage, string>>>({})
  const [hintsOptIn, setHintsOptIn] = useState(false)
  const [editorialOptIn, setEditorialOptIn] = useState(false)
  const [splitPercent, setSplitPercent] = useState(46)
  const [isDragging, setIsDragging] = useState(false)

  const workspaceRef = useRef<HTMLDivElement | null>(null)

  if (!question) {
    return (
      <div className="solver-page">
        <div className="arena-empty" style={{ marginTop: 24 }}>
          <h3>Problem not found</h3>
          <p>
            No public AGNEX DSA Arena problem matches <code>{slug ?? 'this URL'}</code>. Browse the
            current Phase 3 sample set from the Question Bank.
          </p>
          <div className="arena-empty__actions">
            <Link to="/arena/questions" className="arena-button">
              Back to All Questions
            </Link>
            <Link to="/arena" className="arena-button arena-button--quiet">
              DSA Dashboard
            </Link>
          </div>
        </div>
      </div>
    )
  }

  const topic = getTopicById(question.topicId)
  const currentCode = drafts[language] ?? question.starterCode[language]
  const lineCount = Math.max(currentCode.split('\n').length, 10)

  function handleCodeChange(nextValue: string) {
    setDrafts((prev) => ({ ...prev, [language]: nextValue }))
  }

  function handleResetCode() {
    setDrafts((prev) => {
      const next = { ...prev }
      delete next[language]
      return next
    })
  }

  function handleEditorKeyDown(event: KeyboardEvent<HTMLTextAreaElement>) {
    if (event.key !== 'Tab') return
    event.preventDefault()
    const target = event.currentTarget
    const start = target.selectionStart
    const end = target.selectionEnd
    const indent = language === 'Python' ? '    ' : '  '
    const updated = currentCode.slice(0, start) + indent + currentCode.slice(end)
    handleCodeChange(updated)
    requestAnimationFrame(() => {
      target.selectionStart = start + indent.length
      target.selectionEnd = start + indent.length
    })
  }

  function handleDividerPointerDown(event: PointerEvent<HTMLButtonElement>) {
    const container = workspaceRef.current
    if (!container) return
    event.preventDefault()
    event.currentTarget.setPointerCapture(event.pointerId)
    setIsDragging(true)
  }

  function handleDividerPointerMove(event: PointerEvent<HTMLButtonElement>) {
    if (!isDragging || !workspaceRef.current) return
    const rect = workspaceRef.current.getBoundingClientRect()
    if (rect.width <= 0) return
    const next = ((event.clientX - rect.left) / rect.width) * 100
    setSplitPercent(clampSplit(next))
  }

  function handleDividerPointerUp() {
    setIsDragging(false)
  }

  function handleDividerKeyDown(event: KeyboardEvent<HTMLButtonElement>) {
    if (event.key === 'ArrowLeft') {
      event.preventDefault()
      setSplitPercent((prev) => clampSplit(prev - 2))
    } else if (event.key === 'ArrowRight') {
      event.preventDefault()
      setSplitPercent((prev) => clampSplit(prev + 2))
    }
  }

  const workspaceStyle = {
    '--solver-split': `${splitPercent.toFixed(1)}%`,
  } as CSSProperties

  return (
    <div className="solver-page">
      <div className="solver-topbar">
        <nav className="solver-breadcrumb" aria-label="Problem breadcrumb">
          <Link to="/arena">DSA Arena</Link>
          <span aria-hidden="true">/</span>
          <Link to={`/arena/questions?topic=${question.topicId}`}>
            {topic?.name ?? question.topicId}
          </Link>
          <span aria-hidden="true">/</span>
          <span className="solver-id">{question.id}</span>
        </nav>

        <div className="arena-header__meta">
          <span className="arena-pill arena-pill--preview">Judge Offline · Phase 8 Pending</span>
          <Link to="/arena/questions" className="arena-button arena-button--quiet">
            All Questions
          </Link>
        </div>
      </div>

      <div className="solver-mobile-tabs" role="tablist" aria-label="Workspace view">
        <button
          type="button"
          role="tab"
          aria-selected={mobilePane === 'problem'}
          onClick={() => setMobilePane('problem')}
        >
          Problem
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={mobilePane === 'code'}
          onClick={() => setMobilePane('code')}
        >
          Code
        </button>
      </div>

      <div className="solver-workspace" ref={workspaceRef} style={workspaceStyle}>
        {/* LEFT PANEL: Problem statement, hints, opt-in editorial */}
        <section
          aria-label="Problem details"
          className={`solver-pane solver-pane--left ${
            mobilePane === 'code' ? 'solver-pane--hidden-mobile' : ''
          }`}
        >
          <div className="solver-tabs" role="tablist" aria-label="Problem sections">
            <button
              type="button"
              role="tab"
              className="solver-tab"
              aria-selected={leftTab === 'description'}
              onClick={() => setLeftTab('description')}
            >
              Description
            </button>
            <button
              type="button"
              role="tab"
              className="solver-tab"
              aria-selected={leftTab === 'hints'}
              onClick={() => setLeftTab('hints')}
            >
              Hints ({question.hintCount})
            </button>
            <button
              type="button"
              role="tab"
              className="solver-tab"
              aria-selected={leftTab === 'editorial'}
              onClick={() => setLeftTab('editorial')}
            >
              Editorial
            </button>
          </div>

          <div className="solver-left-body">
            <div>
              <h1 className="solver-title">{question.title}</h1>
              <div className="solver-meta-row">
                <span className={`arena-pill arena-pill--${question.difficulty}`}>
                  {question.difficulty.charAt(0).toUpperCase() + question.difficulty.slice(1)}
                </span>
                <span className="arena-pill">{topic?.name ?? question.topicId}</span>
                <span className="arena-pill">{question.subtopic}</span>
                {question.isSamplePreview && (
                  <span className="arena-pill arena-pill--preview">Phase 3 Sample</span>
                )}
              </div>
            </div>

            {leftTab === 'description' && (
              <>
                <div className="solver-block">
                  <h3>Problem Statement</h3>
                  <p>{question.description}</p>
                </div>

                <div className="solver-block">
                  <h3>Input &amp; Output Format</h3>
                  <p>
                    <strong>Input:</strong> {question.inputFormat}
                  </p>
                  <p style={{ marginTop: 6 }}>
                    <strong>Output:</strong> {question.outputFormat}
                  </p>
                </div>

                <div className="solver-block">
                  <h3>Examples</h3>
                  <div style={{ display: 'grid', gap: 12 }}>
                    {question.examples.map((example, idx) => (
                      <div className="solver-example" key={idx}>
                        <span className="solver-example__label">Example {idx + 1}</span>
                        <div>
                          <span className="solver-example__label">Input</span>
                          <pre>{example.input}</pre>
                        </div>
                        <div>
                          <span className="solver-example__label">Output</span>
                          <pre>{example.output}</pre>
                        </div>
                        {example.explanation && (
                          <p style={{ fontSize: 13.5, color: 'var(--muted)' }}>
                            <strong style={{ color: 'var(--text-soft)' }}>Explanation:</strong>{' '}
                            {example.explanation}
                          </p>
                        )}
                      </div>
                    ))}
                  </div>
                </div>

                <div className="solver-block">
                  <h3>Constraints</h3>
                  <ul className="arena-list-clean">
                    {question.constraints.map((constraint) => (
                      <li key={constraint}>
                        <code>{constraint}</code>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="solver-block">
                  <h3>Target Complexity</h3>
                  <div className="arena-header__meta">
                    <span className="arena-pill arena-pill--accent">
                      Time: {question.timeComplexity}
                    </span>
                    <span className="arena-pill">Space: {question.spaceComplexity}</span>
                  </div>
                </div>

                <div className="solver-block">
                  <h3>Tags</h3>
                  <div className="arena-chip-row">
                    {question.tags.map((item) => (
                      <Link
                        key={item}
                        to={`/arena/questions?topic=${question.topicId}`}
                        className="arena-pill"
                      >
                        #{item}
                      </Link>
                    ))}
                  </div>
                </div>
              </>
            )}

            {leftTab === 'hints' && (
              <div className="solver-locked-box">
                <h3>Hints (Private Backend Layer)</h3>
                {!hintsOptIn ? (
                  <>
                    <p style={{ fontSize: 14, color: 'var(--muted)' }}>
                      This problem has <strong>{question.hintCount}</strong> planned hint(s). Hints
                      are kept separate from public frontend bundles and will load on demand from
                      the backend API.
                    </p>
                    <div>
                      <button
                        type="button"
                        className="arena-button"
                        onClick={() => setHintsOptIn(true)}
                      >
                        Request Hints
                      </button>
                    </div>
                  </>
                ) : (
                  <ArenaDemoNotice tag="Server Pending" tone="info">
                    You opted in to view hints, but the authenticated private hint API is scheduled
                    for Phase 7. No hint text is embedded in the client bundle to protect problem
                    integrity.
                  </ArenaDemoNotice>
                )}
              </div>
            )}

            {leftTab === 'editorial' && (
              <div className="solver-locked-box">
                <h3>Editorial &amp; Reference Solutions</h3>
                {!editorialOptIn ? (
                  <>
                    <p style={{ fontSize: 14, color: 'var(--muted)' }}>
                      Editorials and verified Java / C++ / Python reference solutions remain hidden
                      until you explicitly choose to view them.
                    </p>
                    <div>
                      <button
                        type="button"
                        className="arena-button arena-button--quiet"
                        onClick={() => setEditorialOptIn(true)}
                      >
                        I understand — View Editorial
                      </button>
                    </div>
                  </>
                ) : (
                  <ArenaDemoNotice tag="Private Asset" tone="info">
                    Editorials and reference solutions are never shipped in the public frontend
                    bundle. They will be fetched from the protected backend layer after Phase 5/7
                    verification.
                  </ArenaDemoNotice>
                )}
              </div>
            )}
          </div>
        </section>

        {/* RESIZABLE DESKTOP DIVIDER */}
        <button
          type="button"
          className={`solver-resizer ${isDragging ? 'solver-resizer--dragging' : ''}`}
          role="separator"
          aria-orientation="vertical"
          aria-label="Resize problem and code panels"
          aria-valuemin={MIN_SPLIT}
          aria-valuemax={MAX_SPLIT}
          aria-valuenow={Math.round(splitPercent)}
          title="Drag or press Left/Right arrow keys to resize panels"
          onPointerDown={handleDividerPointerDown}
          onPointerMove={handleDividerPointerMove}
          onPointerUp={handleDividerPointerUp}
          onPointerCancel={handleDividerPointerUp}
          onKeyDown={handleDividerKeyDown}
        />

        {/* RIGHT PANEL: Prototype code editor & disabled judge controls */}
        <section
          aria-label="Code editor workspace"
          className={`solver-pane solver-pane--right ${
            mobilePane === 'problem' ? 'solver-pane--hidden-mobile' : ''
          }`}
        >
          <div className="solver-editor-bar">
            <div className="solver-editor-controls">
              <label htmlFor="solver-language" className="arena-kpi__hint" style={{ fontWeight: 600 }}>
                Language
              </label>
              <select
                id="solver-language"
                className="solver-lang-select"
                value={language}
                onChange={(e) => setLanguage(e.target.value as ArenaLanguage)}
              >
                {question.supportedLanguages.map((lang) => (
                  <option key={lang} value={lang}>
                    {lang}
                  </option>
                ))}
              </select>
              <span className="arena-pill arena-pill--preview">Prototype Editor</span>
            </div>

            <button
              type="button"
              className="arena-button arena-button--quiet"
              onClick={handleResetCode}
            >
              Reset Starter
            </button>
          </div>

          <div className="solver-editor-wrap">
            <div className="solver-gutter" aria-hidden="true">
              {Array.from({ length: lineCount }, (_, idx) => (
                <div key={idx}>{idx + 1}</div>
              ))}
            </div>
            <textarea
              className="solver-textarea"
              aria-label={`${language} prototype code editor`}
              spellCheck={false}
              autoCapitalize="off"
              autoCorrect="off"
              value={currentCode}
              onChange={(e) => handleCodeChange(e.target.value)}
              onKeyDown={handleEditorKeyDown}
            />
          </div>

          <div className="solver-action-bar">
            <div className="arena-kpi__hint">
              Draft edits stay in memory during this session only. Monaco + Judge0 arrive in Phase 8.
            </div>
            <div className="arena-header__meta">
              <button
                type="button"
                className="arena-button arena-button--quiet"
                disabled
                title="Disabled until isolated judge integration in Phase 8"
              >
                Run Code (Unavailable)
              </button>
              <button
                type="button"
                className="arena-button"
                disabled
                title="Disabled until isolated judge integration in Phase 8"
              >
                Submit (Unavailable)
              </button>
            </div>
          </div>

          <div className="solver-tabs" role="tablist" aria-label="Console tabs">
            <button
              type="button"
              role="tab"
              className="solver-tab"
              aria-selected={consoleTab === 'cases'}
              onClick={() => setConsoleTab('cases')}
            >
              Sample Test Cases ({question.examples.length})
            </button>
            <button
              type="button"
              role="tab"
              className="solver-tab"
              aria-selected={consoleTab === 'output'}
              onClick={() => setConsoleTab('output')}
            >
              Execution Output
            </button>
          </div>

          <div className="solver-console">
            {consoleTab === 'cases' ? (
              <>
                <div className="solver-case-grid">
                  {question.examples.map((example, idx) => (
                    <div className="solver-example" key={idx}>
                      <span className="solver-example__label">Public Case {idx + 1}</span>
                      <pre>{example.input}</pre>
                      <span className="solver-example__label">Expected Output</span>
                      <pre>{example.output}</pre>
                    </div>
                  ))}
                </div>
                <p className="arena-kpi__hint">
                  Hidden test cases are intentionally excluded from the browser and run strictly
                  server-side once Phase 8 is live.
                </p>
              </>
            ) : (
              <ArenaDemoNotice
                tag="Judge Offline"
                tone="preview"
                title="Code execution and submission are not available until Phase 8."
              >
                AGNEX never simulates passing tests or executes untrusted code inside the browser or
                main application server. When the isolated Judge0 execution proxy is connected,
                verdicts, runtime, and memory metrics will appear here.
              </ArenaDemoNotice>
            )}
          </div>
        </section>
      </div>
    </div>
  )
}

export default ArenaProblemPage

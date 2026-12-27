import {
  useMemo,
  useRef,
  useState,
  type KeyboardEvent as ReactKeyboardEvent,
  type PointerEvent as ReactPointerEvent,
} from 'react'
import { Link, useParams } from 'react-router-dom'
import { readEditorPrefs, writeEditorPrefs, type EditorThemeId } from '../../arena/editorPrefs.ts'
import { executeJudgeRequest, isJudgeConfigured } from '../../arena/judgeClient.ts'
import { useArenaProgress } from '../../arena/progressStore.ts'
import {
  ARENA_QUESTION_BANK,
  findArenaQuestionById,
  findArenaQuestionBySlug,
} from '../../arena/questions.ts'
import {
  clearCodeDraft,
  getStarterCode,
  readCodeDraft,
  writeCodeDraft,
  type EditorLanguage,
} from '../../arena/starterCode.ts'
import { formatOutcomeLabel, useArenaStudy } from '../../arena/studyStore.ts'
import { supabase } from '../../lib/supabase.ts'
import { useTrackSolving } from '../../lib/solvingPresence.ts'
import { findArenaTopic } from '../../arena/topics.ts'
import type { ArenaPublicQuestion, ArenaQuestionStatus } from '../../arena/types.ts'
import ArenaCodeEditor from '../../components/arena/ArenaCodeEditor.tsx'
import ArenaDifficultyBadge from '../../components/arena/ArenaDifficultyBadge.tsx'
import ArenaIcon from '../../components/arena/ArenaIcon.tsx'
import EmptyState from '../../components/EmptyState.tsx'
import { useDocumentTitle } from '../../hooks/useDocumentTitle.ts'

const STATUS_LABELS: Record<ArenaQuestionStatus, string> = {
  not_started: 'Todo',
  attempted: 'Attempted',
  solved: 'Solved',
}

type ProblemTab = 'description' | 'editorial' | 'hints' | 'notes' | 'submissions'
type ConsoleTab = 'testcase' | 'result'
type MobilePane = 'problem' | 'code'

const MIN_SPLIT = 30
const MAX_SPLIT = 68

function ArenaProblemWorkspace({ question }: { question: ArenaPublicQuestion }) {
  const topic = findArenaTopic(question.topicId)
  useTrackSolving()

  useDocumentTitle(`${question.id}: ${question.title} | AGNEX Code Arena`)

  const { progress, statusMap, cycleStatus, toggleBookmark, toggleRevision } = useArenaProgress()
  const {
    isCloud,
    syncError,
    currentNote,
    questionAttempts,
    saveNote,
    logAttempt,
    deleteAttempt,
  } = useArenaStudy(question.id)

  const [mobilePane, setMobilePane] = useState<MobilePane>('problem')
  const [activeTab, setActiveTab] = useState<ProblemTab>('description')
  const [consoleTab, setConsoleTab] = useState<ConsoleTab>('testcase')
  const [consoleOpen, setConsoleOpen] = useState(true)
  const [activeCaseIndex, setActiveCaseIndex] = useState(0)

  const [prefs, setPrefs] = useState(() => readEditorPrefs())
  const [splitPercent, setSplitPercent] = useState(46)
  const [isDragging, setIsDragging] = useState(false)
  const [judgeMessage, setJudgeMessage] = useState<string | null>(null)
  const [noteDraft, setNoteDraft] = useState<string | null>(null)
  const [noteStatus, setNoteStatus] = useState('')
  const [attemptNote, setAttemptNote] = useState('')
  const [attemptStatus, setAttemptStatus] = useState('')
  const [code, setCode] = useState(
    () =>
      readCodeDraft(question.id, prefs.language) ?? getStarterCode(question, prefs.language),
  )

  const containerRef = useRef<HTMLDivElement | null>(null)
  const displayedNote = noteDraft ?? currentNote?.body ?? ''
  const activeExample = question.examples[activeCaseIndex] ?? question.examples[0]

  const neighbors = useMemo(() => {
    const idx = ARENA_QUESTION_BANK.findIndex((item) => item.id === question.id)
    return {
      prev: idx > 0 ? ARENA_QUESTION_BANK[idx - 1] : undefined,
      next:
        idx >= 0 && idx < ARENA_QUESTION_BANK.length - 1
          ? ARENA_QUESTION_BANK[idx + 1]
          : undefined,
    }
  }, [question.id])

  const status = statusMap[question.id] ?? 'not_started'
  const rec = progress[question.id]
  const isBookmarked = Boolean(rec?.bookmarked)
  const needsRevision = Boolean(rec?.needsRevision)
  const isDirty = code !== getStarterCode(question, prefs.language)

  function updatePrefs(patch: Partial<typeof prefs>) {
    const next = { ...prefs, ...patch }
    setPrefs(next)
    writeEditorPrefs(next)
  }

  function handleLanguageChange(nextLanguage: EditorLanguage) {
    updatePrefs({ language: nextLanguage })
    const saved = readCodeDraft(question.id, nextLanguage)
    setCode(saved ?? getStarterCode(question, nextLanguage))
    setJudgeMessage(null)
  }

  function handleThemeChange(nextTheme: EditorThemeId) {
    updatePrefs({ theme: nextTheme })
  }

  function handleCodeChange(nextCode: string) {
    setCode(nextCode)
    writeCodeDraft(question.id, prefs.language, nextCode)
  }

  function handleResetCode() {
    clearCodeDraft(question.id, prefs.language)
    setCode(getStarterCode(question, prefs.language))
  }

  async function handleJudgeClick(action: 'run' | 'submit') {
    setConsoleOpen(true)
    setConsoleTab('result')
    setJudgeMessage('Sending to isolated judge...')
    const session = supabase ? (await supabase.auth.getSession()).data.session : null
    const res = await executeJudgeRequest(
      { questionId: question.id, mode: action, language: prefs.language, code },
      session?.access_token,
    )
    setJudgeMessage(`${res.verdict}: ${res.message}`)
  }

  function handleDividerPointerDown(event: ReactPointerEvent<HTMLDivElement>) {
    event.preventDefault()
    event.currentTarget.setPointerCapture(event.pointerId)
    setIsDragging(true)
  }

  function handleDividerPointerMove(event: ReactPointerEvent<HTMLDivElement>) {
    if (!isDragging || !containerRef.current) return
    const rect = containerRef.current.getBoundingClientRect()
    if (rect.width <= 0) return
    const rawPercent = ((event.clientX - rect.left) / rect.width) * 100
    setSplitPercent(Math.min(MAX_SPLIT, Math.max(MIN_SPLIT, Math.round(rawPercent))))
  }

  function handleDividerPointerUp(event: ReactPointerEvent<HTMLDivElement>) {
    if (!isDragging) return
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId)
    }
    setIsDragging(false)
  }

  function handleDividerKeyDown(event: ReactKeyboardEvent<HTMLDivElement>) {
    if (event.key === 'ArrowLeft') {
      event.preventDefault()
      setSplitPercent((prev) => Math.max(MIN_SPLIT, prev - 2))
    } else if (event.key === 'ArrowRight') {
      event.preventDefault()
      setSplitPercent((prev) => Math.min(MAX_SPLIT, prev + 2))
    }
  }

  return (
    <div className="lc-shell">
      {/* Compact LeetCode-style Action Header */}
      <header className="lc-topbar">
        <div className="lc-topbar__left">
          <Link to="/arena/problems" className="lc-nav-btn">
            <ArenaIcon name="problems" size={14} />
            <span>Problem List</span>
          </Link>

          <div className="lc-pager" aria-label="Previous and next problem">
            {neighbors.prev ? (
              <Link
                to={`/arena/problems/${neighbors.prev.slug}`}
                className="lc-icon-btn"
                title={`Previous: ${neighbors.prev.title}`}
                aria-label="Previous problem"
              >
                <ArenaIcon name="collapse" size={14} />
              </Link>
            ) : (
              <span className="lc-icon-btn is-disabled" aria-hidden="true">
                <ArenaIcon name="collapse" size={14} />
              </span>
            )}
            {neighbors.next ? (
              <Link
                to={`/arena/problems/${neighbors.next.slug}`}
                className="lc-icon-btn"
                title={`Next: ${neighbors.next.title}`}
                aria-label="Next problem"
              >
                <ArenaIcon name="expand" size={14} />
              </Link>
            ) : (
              <span className="lc-icon-btn is-disabled" aria-hidden="true">
                <ArenaIcon name="expand" size={14} />
              </span>
            )}
          </div>
        </div>

        <div className="lc-topbar__center">
          <button
            type="button"
            className="lc-run-btn"
            onClick={() => void handleJudgeClick('run')}
            title={isJudgeConfigured ? 'Run sample tests' : 'Requires VITE_JUDGE_API_URL'}
          >
            Run {!isJudgeConfigured && <span className="lc-soon-tag">Soon</span>}
          </button>
          <button
            type="button"
            className="lc-submit-btn"
            onClick={() => void handleJudgeClick('submit')}
            title={isJudgeConfigured ? 'Submit solution' : 'Requires VITE_JUDGE_API_URL'}
          >
            Submit {!isJudgeConfigured && <span className="lc-soon-tag">Soon</span>}
          </button>
        </div>

        <div className="lc-topbar__right">
          <button
            type="button"
            className={`lc-icon-btn${isBookmarked ? ' is-bookmarked' : ''}`}
            aria-pressed={isBookmarked}
            aria-label={isBookmarked ? 'Remove bookmark' : 'Bookmark problem'}
            title={isBookmarked ? 'Bookmarked' : 'Bookmark'}
            onClick={() => toggleBookmark(question.id)}
          >
            <ArenaIcon name="bookmark" size={15} />
          </button>
          <button
            type="button"
            className={`lc-icon-btn${needsRevision ? ' is-revision' : ''}`}
            aria-pressed={needsRevision}
            aria-label={needsRevision ? 'Remove from revision queue' : 'Mark for revision'}
            title={needsRevision ? 'In revision queue' : 'Mark for revision'}
            onClick={() => toggleRevision(question.id)}
          >
            <ArenaIcon name="revision" size={15} />
          </button>
          <button
            type="button"
            className={`lc-status-pill lc-status--${status}`}
            onClick={() => cycleStatus(question.id)}
            title="Click to cycle status: Todo → Attempted → Solved"
          >
            {STATUS_LABELS[status]}
          </button>
        </div>
      </header>

      {/* Mobile Tab Switcher */}
      <div className="ide-mobile-tabs" role="tablist" aria-label="Workspace view">
        <button
          type="button"
          role="tab"
          aria-selected={mobilePane === 'problem'}
          className={`ide-mobile-tab${mobilePane === 'problem' ? ' active' : ''}`}
          onClick={() => setMobilePane('problem')}
        >
          Problem
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={mobilePane === 'code'}
          className={`ide-mobile-tab${mobilePane === 'code' ? ' active' : ''}`}
          onClick={() => setMobilePane('code')}
        >
          Code
        </button>
      </div>

      {/* Main Split Workspace */}
      <div
        ref={containerRef}
        className={`lc-workspace${isDragging ? ' is-dragging' : ''}`}
      >
        {/* LEFT PANEL: Problem Card */}
        <section
          className={`lc-card lc-card--left${mobilePane !== 'problem' ? ' is-hidden-mobile' : ''}`}
          style={{ flexBasis: `${splitPercent}%` }}
          aria-label="Problem description"
        >
          <div className="lc-tabbar" role="tablist" aria-label="Problem sections">
            {(
              [
                ['description', 'Description'],
                ['editorial', 'Editorial'],
                ['hints', `Hints (${question.hints.length})`],
                ['notes', currentNote?.body ? 'Notes •' : 'Notes'],
                ['submissions', `Submissions (${questionAttempts.length})`],
              ] as const
            ).map(([tabId, label]) => (
              <button
                key={tabId}
                type="button"
                role="tab"
                aria-selected={activeTab === tabId}
                className={`lc-tab${activeTab === tabId ? ' active' : ''}`}
                onClick={() => setActiveTab(tabId)}
              >
                {label}
              </button>
            ))}
          </div>

          <div className="lc-scroll">
            {activeTab === 'description' && (
              <div className="lc-doc">
                <div className="lc-doc__header">
                  <span className="arena-mono lc-doc__id">{question.id}</span>
                  <h1>{question.title}</h1>
                  <div className="lc-meta-pills">
                    <ArenaDifficultyBadge difficulty={question.difficulty} />
                    {topic && (
                      <Link to={`/arena/problems?topic=${topic.id}`} className="lc-meta-chip">
                        {topic.name}
                      </Link>
                    )}
                    <span className="lc-meta-chip arena-mono">~{question.estimatedMinutes} min</span>
                  </div>
                </div>

                <p className="lc-statement">{question.statement}</p>

                <div className="lc-io-box">
                  <p>
                    <strong>Input:</strong> {question.inputFormat}
                  </p>
                  <p>
                    <strong>Output:</strong> {question.outputFormat}
                  </p>
                </div>

                <div className="lc-examples">
                  {question.examples.map((ex, idx) => (
                    <div key={idx} className="lc-example">
                      <p className="lc-example__label">Example {idx + 1}:</p>
                      <div className="lc-example__block arena-mono">
                        <div>
                          <span className="lc-ex-key">Input: </span>
                          {ex.input}
                        </div>
                        <div>
                          <span className="lc-ex-key">Output: </span>
                          {ex.output}
                        </div>
                        <div>
                          <span className="lc-ex-key">Explanation: </span>
                          <span className="lc-ex-explain">{ex.explanation}</span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="lc-constraints">
                  <h2>Constraints:</h2>
                  <ul className="arena-mono">
                    {question.constraints.map((c) => (
                      <li key={c}>{c}</li>
                    ))}
                  </ul>
                </div>

                <details className="lc-accordion">
                  <summary>Topics &amp; Pattern Tags ({question.placementTags.length + question.patternTags.length})</summary>
                  <div className="ux-cell-tags">
                    {question.placementTags.map((tag) => (
                      <span key={tag} className="arena-tag arena-tag--placement">
                        {tag}
                      </span>
                    ))}
                    {question.patternTags.map((tag) => (
                      <span key={tag} className="arena-tag">
                        {tag}
                      </span>
                    ))}
                  </div>
                </details>

                {question.relatedIds.length > 0 && (
                  <details className="lc-accordion">
                    <summary>Similar Questions ({question.relatedIds.length})</summary>
                    <ul className="ide-related-list">
                      {question.relatedIds.map((rid) => {
                        const rel = findArenaQuestionById(rid)
                        if (!rel) return null
                        return (
                          <li key={rid}>
                            <Link to={`/arena/problems/${rel.slug}`} className="ide-related-link">
                              <span className="arena-mono">{rel.id}</span>
                              <span>{rel.title}</span>
                              <ArenaDifficultyBadge difficulty={rel.difficulty} />
                            </Link>
                          </li>
                        )
                      })}
                    </ul>
                  </details>
                )}
              </div>
            )}

            {activeTab === 'editorial' && (
              <div className="lc-doc">
                <h2>Editorial &amp; Optimal Approach</h2>
                <div className="ide-complexity-bar arena-mono">
                  <span>Time: {question.timeComplexity}</span>
                  <span>Space: {question.spaceComplexity}</span>
                </div>
                <p className="ide-approach-box">
                  <strong>Optimal Approach:</strong> {question.optimalApproach}
                </p>
                <p className="lc-statement">{question.editorial}</p>
              </div>
            )}

            {activeTab === 'hints' && (
              <div className="lc-doc">
                <h2>Hints</h2>
                <p className="ux-muted">Expand a hint only when you get stuck.</p>
                {question.hints.map((hint, idx) => (
                  <details key={idx} className="lc-accordion" open={idx === 0}>
                    <summary>Hint {idx + 1}</summary>
                    <p className="lc-statement">{hint}</p>
                  </details>
                ))}
              </div>
            )}

            {activeTab === 'notes' && (
              <div className="lc-doc">
                <div className="arena-panel__row">
                  <h2>Personal Notes</h2>
                  <span className="arena-local-badge">
                    {isCloud ? 'Account synced' : 'Local draft'}
                  </span>
                </div>
                {syncError && <p className="form-error" role="alert">{syncError}</p>}
                <textarea
                  className="ide-note-input"
                  rows={10}
                  maxLength={4000}
                  aria-label="Personal notes for this problem"
                  placeholder="Write your thought process, edge cases, or mistakes to remember..."
                  value={displayedNote}
                  onChange={(event) => {
                    setNoteDraft(event.target.value)
                    setNoteStatus('')
                  }}
                />
                <div className="ide-note-actions">
                  <span className="arena-mono ux-muted-sm">{displayedNote.length} / 4000</span>
                  <div className="ide-footer__btns">
                    <button
                      type="button"
                      className="secondary-button"
                      onClick={() => {
                        void saveNote(question.id, '').then((ok) => {
                          if (ok) {
                            setNoteDraft('')
                            setNoteStatus('Note cleared.')
                          }
                        })
                      }}
                    >
                      Clear
                    </button>
                    <button
                      type="button"
                      className="primary-button"
                      onClick={() => {
                        void saveNote(question.id, displayedNote).then((ok) => {
                          if (ok) {
                            setNoteDraft(null)
                            setNoteStatus(isCloud ? 'Saved to your account.' : 'Saved locally.')
                          }
                        })
                      }}
                    >
                      Save Note
                    </button>
                  </div>
                </div>
                {noteStatus && <p className="ux-muted-sm" role="status">{noteStatus}</p>}
              </div>
            )}

            {activeTab === 'submissions' && (
              <div className="lc-doc">
                <div className="arena-panel__row">
                  <h2>Submissions &amp; Attempts</h2>
                  <span className="arena-local-badge">
                    {isCloud ? 'Account history' : 'Local history'}
                  </span>
                </div>
                <p className="ux-muted-sm">
                  Manual study logs are separated from judge-verified verdicts (Phase 8).
                </p>
                {syncError && <p className="form-error" role="alert">{syncError}</p>}

                <div className="ide-attempt-logger">
                  <input
                    type="text"
                    className="arena-input"
                    maxLength={500}
                    placeholder="Optional note for this attempt..."
                    value={attemptNote}
                    onChange={(event) => setAttemptNote(event.target.value)}
                  />
                  <div className="ide-footer__btns">
                    <button
                      type="button"
                      className="secondary-button"
                      onClick={() => {
                        void logAttempt(question.id, prefs.language, 'attempted', attemptNote).then(
                          (ok) => {
                            if (ok) {
                              setAttemptNote('')
                              setAttemptStatus('Manual attempt logged.')
                            }
                          },
                        )
                      }}
                    >
                      Log Attempt
                    </button>
                    <button
                      type="button"
                      className="primary-button"
                      onClick={() => {
                        void logAttempt(
                          question.id,
                          prefs.language,
                          'solved_manual',
                          attemptNote,
                        ).then((ok) => {
                          if (ok) {
                            setAttemptNote('')
                            setAttemptStatus('Manual solve recorded (not judge-verified).')
                          }
                        })
                      }}
                    >
                      Log Manual Solve
                    </button>
                  </div>
                  {attemptStatus && <p className="ux-muted-sm" role="status">{attemptStatus}</p>}
                </div>

                {questionAttempts.length === 0 ? (
                  <p className="ux-muted">No attempts logged yet.</p>
                ) : (
                  <ul className="ide-attempt-list">
                    {questionAttempts.map((item) => (
                      <li key={item.id} className="ide-attempt-item">
                        <div>
                          <div className="ide-attempt-item__top">
                            <span
                              className={`arena-tag${
                                item.verificationSource === 'judge_verified'
                                  ? ' arena-tag--verified'
                                  : ''
                              }`}
                            >
                              {formatOutcomeLabel(item.outcome)}
                            </span>
                            <span className="arena-mono ide-attempt-lang">{item.language}</span>
                            <span className="ux-muted-sm">
                              {new Date(item.createdAt).toLocaleString()}
                            </span>
                          </div>
                          {item.note && <p className="ide-attempt-note">{item.note}</p>}
                        </div>
                        {item.verificationSource === 'manual' && (
                          <button
                            type="button"
                            className="arena-icon-btn"
                            onClick={() => void deleteAttempt(item.id)}
                          >
                            Remove
                          </button>
                        )}
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            )}
          </div>
        </section>

        {/* Draggable Split Divider */}
        <div
          className="lc-resizer"
          role="separator"
          aria-orientation="vertical"
          aria-label="Resize problem and code panels"
          aria-valuemin={MIN_SPLIT}
          aria-valuemax={MAX_SPLIT}
          aria-valuenow={splitPercent}
          tabIndex={0}
          onPointerDown={handleDividerPointerDown}
          onPointerMove={handleDividerPointerMove}
          onPointerUp={handleDividerPointerUp}
          onPointerCancel={handleDividerPointerUp}
          onKeyDown={handleDividerKeyDown}
        />

        {/* RIGHT PANEL: Code Editor + Bottom Testcase Drawer */}
        <div
          className={`lc-right-stack${mobilePane !== 'code' ? ' is-hidden-mobile' : ''}`}
        >
          <section className="lc-card lc-card--editor" aria-label="Code editor">
            <div className="lc-tabbar">
              <span className="lc-tab active lc-code-badge">&lt;/&gt; Code</span>
            </div>
            <ArenaCodeEditor
              code={code}
              language={prefs.language}
              theme={prefs.theme}
              fontSize={prefs.fontSize}
              wordWrap={prefs.wordWrap}
              isDirty={isDirty}
              onCodeChange={handleCodeChange}
              onLanguageChange={handleLanguageChange}
              onThemeChange={handleThemeChange}
              onFontSizeChange={(fontSize) => updatePrefs({ fontSize })}
              onWordWrapChange={(wordWrap) => updatePrefs({ wordWrap })}
              onReset={handleResetCode}
              onStatusMessage={setJudgeMessage}
            />
          </section>

          <section
            className={`lc-card lc-card--console${consoleOpen ? ' is-open' : ''}`}
            aria-label="Test cases and results"
          >
            <div className="lc-tabbar lc-console-bar">
              <div className="lc-console-tabs" role="tablist">
                <button
                  type="button"
                  role="tab"
                  aria-selected={consoleTab === 'testcase'}
                  className={`lc-tab${consoleTab === 'testcase' ? ' active' : ''}`}
                  onClick={() => {
                    setConsoleTab('testcase')
                    setConsoleOpen(true)
                  }}
                >
                  Testcase
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={consoleTab === 'result'}
                  className={`lc-tab${consoleTab === 'result' ? ' active' : ''}`}
                  onClick={() => {
                    setConsoleTab('result')
                    setConsoleOpen(true)
                  }}
                >
                  Test Result
                </button>
              </div>
              <button
                type="button"
                className="lc-console-toggle"
                aria-expanded={consoleOpen}
                onClick={() => setConsoleOpen((prev) => !prev)}
              >
                {consoleOpen ? 'Hide ▾' : 'Show ▴'}
              </button>
            </div>

            {consoleOpen && (
              <div className="lc-console-body">
                {consoleTab === 'testcase' && activeExample && (
                  <div className="lc-case-wrap">
                    <div className="lc-case-pills">
                      {question.examples.map((_, idx) => (
                        <button
                          key={idx}
                          type="button"
                          className={`lc-case-pill${activeCaseIndex === idx ? ' active' : ''}`}
                          onClick={() => setActiveCaseIndex(idx)}
                        >
                          Case {idx + 1}
                        </button>
                      ))}
                    </div>

                    <div className="lc-case-fields">
                      <div className="lc-case-field">
                        <span className="lc-case-label">Input</span>
                        <pre className="lc-case-box arena-mono">{activeExample.input}</pre>
                      </div>
                      <div className="lc-case-field">
                        <span className="lc-case-label">Expected Output</span>
                        <pre className="lc-case-box arena-mono">{activeExample.output}</pre>
                      </div>
                    </div>
                  </div>
                )}

                {consoleTab === 'result' && (
                  <div className="lc-result-empty" role="status">
                    <p className="lc-result-title">Online Judge Not Connected (Phase 8)</p>
                    <p className="ux-muted-sm">
                      {judgeMessage ??
                        'Click Run or Submit once the isolated server-side judge is enabled in Phase 8. Your code drafts are safely saved in this browser.'}
                    </p>
                  </div>
                )}
              </div>
            )}
          </section>
        </div>
      </div>
    </div>
  )
}

function ArenaProblemDetailPage() {
  const { slug } = useParams<{ slug: string }>()
  const question = slug ? findArenaQuestionBySlug(slug) : undefined

  if (!question) {
    return (
      <div className="ux-page">
        <EmptyState
          title="Problem not found"
          message="We couldn't find a problem matching this URL in the AGNEX DSA Arena bank."
        >
          <Link to="/arena/problems" className="primary-button">
            Back to All Problems
          </Link>
        </EmptyState>
      </div>
    )
  }

  return <ArenaProblemWorkspace key={question.id} question={question} />
}

export default ArenaProblemDetailPage

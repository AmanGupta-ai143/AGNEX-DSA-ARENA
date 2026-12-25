import { useState } from 'react'
import { ARENA_QUESTION_BANK } from '../../arena/questions.ts'
import {
  draftToPublicQuestion,
  validateAdminQuestion,
  type AdminQuestionDraft,
} from '../../arena/questionValidator.ts'
import { ARENA_TOPICS } from '../../arena/topics.ts'
import type { ArenaDifficulty } from '../../arena/types.ts'
import { useAuth } from '../../auth/useAuth.ts'
import { useDocumentTitle } from '../../hooks/useDocumentTitle.ts'

const EMPTY_DRAFT: AdminQuestionDraft = {
  id: 'AGX-ARR-099',
  slug: 'new-sample-problem',
  title: '',
  topicId: 'arrays',
  difficulty: 'medium',
  statement: '',
  inputFormat: '',
  outputFormat: '',
  constraintsText: '1 <= n <= 10^5',
  sampleInput: '',
  sampleOutput: '',
  sampleExplanation: '',
  hintsText: 'Think about the core invariant.',
  editorial: '',
  optimalApproach: '',
  timeComplexity: 'O(n)',
  spaceComplexity: 'O(1)',
  published: false,
}

function ArenaAdminPage() {
  useDocumentTitle('Admin Question Manager | AGNEX DSA Arena')
  const { user, isConfigured } = useAuth()
  const isAdmin = Boolean(
    user?.app_metadata && (user.app_metadata as Record<string, unknown>).role === 'admin',
  )

  const [drafts, setDrafts] = useState<AdminQuestionDraft[]>([])
  const [form, setForm] = useState<AdminQuestionDraft>(EMPTY_DRAFT)
  const [errors, setErrors] = useState<string[]>([])
  const [notice, setNotice] = useState('')
  const [previewOpen, setPreviewOpen] = useState(false)

  function handleSaveDraft() {
    const validationErrors = validateAdminQuestion(form)
    if (validationErrors.length > 0) {
      setErrors(validationErrors)
      setNotice('')
      return
    }
    setErrors([])
    setDrafts((prev) => [form, ...prev.filter((d) => d.id !== form.id)])
    setNotice(`Validated and saved "${form.id}" to local admin staging.`)
  }

  function handleTogglePublish(id: string) {
    setDrafts((prev) =>
      prev.map((d) => (d.id === id ? { ...d, published: !d.published } : d)),
    )
  }

  function handleExportJson() {
    const payload = drafts.map(draftToPublicQuestion)
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = 'agnex-admin-questions.json'
    a.click()
    URL.revokeObjectURL(url)
    setNotice(`Exported ${payload.length} question(s) to JSON.`)
  }

  return (
    <div className="ux-page">
      <header className="ux-page-head">
        <div>
          <h1>Admin Question Management</h1>
          <p className="ux-muted">
            Create, validate, preview, publish/archive, and export original AGNEX problems.
          </p>
        </div>
        <span className="arena-local-badge">
          {isConfigured
            ? isAdmin
              ? 'Admin Role Verified'
              : 'Staging Mode (Admin role required for DB publish)'
            : 'Local Staging Mode'}
        </span>
      </header>

      <section className="ux-card">
        <div className="ux-card__head">
          <h2>Question Authoring &amp; Validation</h2>
          <div className="ide-footer__btns">
            <button
              type="button"
              className="secondary-button"
              onClick={() => setPreviewOpen((p) => !p)}
            >
              {previewOpen ? 'Hide Preview' : 'Preview'}
            </button>
            <button
              type="button"
              className="secondary-button"
              onClick={handleExportJson}
              disabled={drafts.length === 0}
            >
              Export JSON ({drafts.length})
            </button>
          </div>
        </div>

        {errors.length > 0 && (
          <ul className="form-error" role="alert">
            {errors.map((err) => (
              <li key={err}>{err}</li>
            ))}
          </ul>
        )}
        {notice && (
          <p className="ux-muted-sm" role="status">
            {notice}
          </p>
        )}

        <div className="ux-two-col">
          <label className="arena-select-field">
            <span className="arena-select-field__label">Question ID</span>
            <input
              className="ux-input"
              value={form.id}
              onChange={(e) => setForm({ ...form, id: e.target.value })}
            />
          </label>
          <label className="arena-select-field">
            <span className="arena-select-field__label">URL Slug</span>
            <input
              className="ux-input"
              value={form.slug}
              onChange={(e) => setForm({ ...form, slug: e.target.value })}
            />
          </label>
          <label className="arena-select-field">
            <span className="arena-select-field__label">Title</span>
            <input
              className="ux-input"
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
            />
          </label>
          <label className="arena-select-field">
            <span className="arena-select-field__label">Stage / Topic</span>
            <select
              className="ux-select"
              value={form.topicId}
              onChange={(e) => setForm({ ...form, topicId: e.target.value })}
            >
              {ARENA_TOPICS.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.stageNumber}. {t.name}
                </option>
              ))}
            </select>
          </label>
          <label className="arena-select-field">
            <span className="arena-select-field__label">Difficulty</span>
            <select
              className="ux-select"
              value={form.difficulty}
              onChange={(e) => setForm({ ...form, difficulty: e.target.value as ArenaDifficulty })}
            >
              <option value="easy">Easy</option>
              <option value="medium">Medium</option>
              <option value="hard">Hard</option>
            </select>
          </label>
          <label className="arena-select-field">
            <span className="arena-select-field__label">Time / Space Complexity</span>
            <input
              className="ux-input"
              placeholder="O(n) | O(1)"
              value={`${form.timeComplexity} | ${form.spaceComplexity}`}
              onChange={(e) => {
                const [t = 'O(n)', s = 'O(1)'] = e.target.value.split('|').map((x) => x.trim())
                setForm({ ...form, timeComplexity: t, spaceComplexity: s })
              }}
            />
          </label>
        </div>

        <label className="arena-select-field">
          <span className="arena-select-field__label">Problem Statement</span>
          <textarea
            className="ide-note-input"
            rows={4}
            value={form.statement}
            onChange={(e) => setForm({ ...form, statement: e.target.value })}
          />
        </label>

        <div className="ux-two-col">
          <label className="arena-select-field">
            <span className="arena-select-field__label">Sample Input</span>
            <input
              className="ux-input"
              value={form.sampleInput}
              onChange={(e) => setForm({ ...form, sampleInput: e.target.value })}
            />
          </label>
          <label className="arena-select-field">
            <span className="arena-select-field__label">Sample Output</span>
            <input
              className="ux-input"
              value={form.sampleOutput}
              onChange={(e) => setForm({ ...form, sampleOutput: e.target.value })}
            />
          </label>
        </div>

        <label className="arena-select-field">
          <span className="arena-select-field__label">Editorial</span>
          <textarea
            className="ide-note-input"
            rows={3}
            value={form.editorial}
            onChange={(e) => setForm({ ...form, editorial: e.target.value })}
          />
        </label>

        <div>
          <button type="button" className="primary-button" onClick={handleSaveDraft}>
            Validate &amp; Stage Question
          </button>
        </div>
      </section>

      {previewOpen && (
        <section className="ux-card" aria-label="Question preview">
          <h2>Live Preview: {form.title || 'Untitled Question'}</h2>
          <p className="lc-statement">{form.statement || 'No statement yet.'}</p>
        </section>
      )}

      <section className="ux-card">
        <h2>
          Staged Questions ({drafts.length}) · Published Catalog ({ARENA_QUESTION_BANK.length})
        </h2>
        {drafts.length === 0 ? (
          <p className="ux-muted-sm">No staged admin drafts yet.</p>
        ) : (
          <ul className="ux-mini-list">
            {drafts.map((d) => (
              <li key={d.id} className="ux-mini-row">
                <div>
                  <span className="arena-mono ux-muted-sm">{d.id}</span>
                  <p className="ux-mini-row__title">{d.title}</p>
                </div>
                <button
                  type="button"
                  className="secondary-button"
                  onClick={() => handleTogglePublish(d.id)}
                >
                  {d.published ? 'Published (Archive)' : 'Draft (Publish)'}
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  )
}

export default ArenaAdminPage

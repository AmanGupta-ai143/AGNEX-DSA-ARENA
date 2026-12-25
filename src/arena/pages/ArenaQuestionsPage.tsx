import { useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { useDocumentTitle } from '../../hooks/useDocumentTitle.ts'
import {
  ARENA_DIFFICULTIES,
  ARENA_LANGUAGES,
  ARENA_TOPICS,
  TOTAL_PLANNED_QUESTIONS,
  getTopicById,
} from '../arenaData.ts'
import { PUBLIC_ARENA_QUESTIONS } from '../data/publicQuestions.ts'
import { filterPublicQuestions, getUniqueTags } from '../data/questionFilters.ts'
import type { ArenaDifficulty, ArenaLanguage, ArenaQuestionStatus } from '../types.ts'
import ArenaDemoNotice from '../components/ArenaDemoNotice.tsx'

const AVAILABLE_TAGS = getUniqueTags(PUBLIC_ARENA_QUESTIONS)

function ArenaQuestionsPage() {
  useDocumentTitle('All Questions | AGNEX DSA Arena')
  const [searchParams, setSearchParams] = useSearchParams()

  const initialTopic = searchParams.get('topic') ?? 'all'
  const initialDiff = (searchParams.get('difficulty') as ArenaDifficulty | 'all' | null) ?? 'all'

  const [query, setQuery] = useState('')
  const [topicId, setTopicId] = useState<string>(initialTopic)
  const [difficulty, setDifficulty] = useState<ArenaDifficulty | 'all'>(initialDiff)
  const [status, setStatus] = useState<ArenaQuestionStatus | 'all'>('all')
  const [language, setLanguage] = useState<ArenaLanguage | 'all'>('all')
  const [tag, setTag] = useState<string>('all')
  const [bookmarkedOnly, setBookmarkedOnly] = useState(false)

  const selectedTopic = topicId === 'all' ? undefined : getTopicById(topicId)

  const filteredQuestions = useMemo(
    () =>
      filterPublicQuestions(PUBLIC_ARENA_QUESTIONS, {
        query,
        topicId,
        difficulty,
        status,
        language,
        bookmarkedOnly,
        tag,
      }),
    [query, topicId, difficulty, status, language, bookmarkedOnly, tag],
  )

  function handleTopicChange(next: string) {
    setTopicId(next)
    const updated = new URLSearchParams(searchParams)
    if (next === 'all') updated.delete('topic')
    else updated.set('topic', next)
    setSearchParams(updated, { replace: true })
  }

  function handleDifficultyChange(next: ArenaDifficulty | 'all') {
    setDifficulty(next)
    const updated = new URLSearchParams(searchParams)
    if (next === 'all') updated.delete('difficulty')
    else updated.set('difficulty', next)
    setSearchParams(updated, { replace: true })
  }

  function resetFilters() {
    setQuery('')
    setTopicId('all')
    setDifficulty('all')
    setStatus('all')
    setLanguage('all')
    setTag('all')
    setBookmarkedOnly(false)
    setSearchParams({}, { replace: true })
  }

  return (
    <div>
      <section className="arena-section" aria-labelledby="arena-q-heading">
        <div className="arena-section__head">
          <h2 id="arena-q-heading">All Questions</h2>
          <span className="arena-pill">
            {filteredQuestions.length} of {PUBLIC_ARENA_QUESTIONS.length} sample shown ·{' '}
            {selectedTopic ? selectedTopic.plannedCount : TOTAL_PLANNED_QUESTIONS} planned
          </span>
        </div>

        <ArenaDemoNotice
          tag="Phase 3 Sample"
          tone="info"
          title={`${PUBLIC_ARENA_QUESTIONS.length} original public sample problems loaded.`}
        >
          Hidden test cases, reference solutions, hints, and editorials are strictly excluded from
          the frontend bundle. Progress and bookmarks are not saved yet, so filtering by Solved,
          Attempted, Needs Revision, or Bookmarked returns 0 items until Phases 6–7. Batch 1 (50
          verified problems) arrives in Phase 5.
        </ArenaDemoNotice>

        <div className="arena-filters" style={{ marginTop: 18 }}>
          <div className="arena-filters__row">
            <label className="arena-field">
              Search
              <input
                type="search"
                className="arena-input"
                placeholder="Search title, tag, or ID (e.g. AGX-ARR-001)"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
              />
            </label>

            <label className="arena-field">
              Topic
              <select
                className="arena-select"
                value={topicId}
                onChange={(e) => handleTopicChange(e.target.value)}
              >
                <option value="all">All 18 topics</option>
                {ARENA_TOPICS.map((topic) => (
                  <option key={topic.id} value={topic.id}>
                    {topic.categoryNumber}. {topic.name} ({topic.plannedCount} planned)
                  </option>
                ))}
              </select>
            </label>

            <label className="arena-field">
              Status
              <select
                className="arena-select"
                value={status}
                onChange={(e) => setStatus(e.target.value as ArenaQuestionStatus | 'all')}
              >
                <option value="all">All statuses</option>
                <option value="not_started">Not Started</option>
                <option value="attempted">Attempted</option>
                <option value="solved">Solved</option>
                <option value="needs_revision">Needs Revision</option>
              </select>
            </label>

            <label className="arena-field">
              Language
              <select
                className="arena-select"
                value={language}
                onChange={(e) => setLanguage(e.target.value as ArenaLanguage | 'all')}
              >
                <option value="all">All languages</option>
                {ARENA_LANGUAGES.map((lang) => (
                  <option key={lang} value={lang}>
                    {lang}
                  </option>
                ))}
              </select>
            </label>

            <label className="arena-field">
              Tag
              <select
                className="arena-select"
                value={tag}
                onChange={(e) => setTag(e.target.value)}
              >
                <option value="all">All tags</option>
                {AVAILABLE_TAGS.map((item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </select>
            </label>
          </div>

          <div className="arena-chip-row">
            <button
              type="button"
              className="arena-chip"
              aria-pressed={difficulty === 'all'}
              onClick={() => handleDifficultyChange('all')}
            >
              All Levels
            </button>
            {ARENA_DIFFICULTIES.map((diff) => (
              <button
                key={diff.id}
                type="button"
                className="arena-chip"
                aria-pressed={difficulty === diff.id}
                onClick={() => handleDifficultyChange(diff.id)}
              >
                {diff.label}
              </button>
            ))}
            <button
              type="button"
              className="arena-chip"
              aria-pressed={bookmarkedOnly}
              onClick={() => setBookmarkedOnly((prev) => !prev)}
            >
              Bookmarked Only
            </button>
            <button type="button" className="arena-button arena-button--quiet" onClick={resetFilters}>
              Reset
            </button>
          </div>
        </div>
      </section>

      <section className="arena-section" aria-label="Question results">
        <div className="arena-table-wrap">
          <table className="arena-table">
            <thead>
              <tr>
                <th>Status</th>
                <th>ID</th>
                <th>Title</th>
                <th>Topic</th>
                <th>Difficulty</th>
                <th>Languages</th>
              </tr>
            </thead>
            <tbody>
              {filteredQuestions.length === 0 ? (
                <tr>
                  <td colSpan={6}>
                    <div className="arena-empty">
                      <h3>No matching sample questions</h3>
                      <p>
                        {selectedTopic
                          ? `${selectedTopic.plannedCount} initial titles are planned for ${selectedTopic.name}. `
                          : ''}
                        Try clearing one or more filters, or browse the 6 Phase 3 original sample
                        questions while Batch 1 (50 verified problems) is prepared for Phase 5.
                      </p>
                      <div className="arena-empty__actions">
                        <button type="button" className="arena-button" onClick={resetFilters}>
                          Reset Filters
                        </button>
                        <Link to="/arena/topics" className="arena-button arena-button--quiet">
                          Explore 18 Topics
                        </Link>
                      </div>
                    </div>
                  </td>
                </tr>
              ) : (
                filteredQuestions.map((question) => {
                  const topic = getTopicById(question.topicId)
                  return (
                    <tr key={question.id}>
                      <td>
                        <span className="arena-pill">Not Started</span>
                      </td>
                      <td style={{ fontFamily: 'var(--font-code)', color: 'var(--cyan)' }}>
                        {question.id}
                      </td>
                      <td>
                        <Link
                          to={`/arena/problems/${question.slug}`}
                          className="arena-section__link"
                          style={{ fontWeight: 600 }}
                        >
                          {question.title}
                        </Link>
                        <div style={{ fontSize: 12, color: 'var(--muted)', marginTop: 2 }}>
                          {question.subtopic} · Sample Preview
                        </div>
                      </td>
                      <td>{topic?.name ?? question.topicId}</td>
                      <td>
                        <span className={`arena-pill arena-pill--${question.difficulty}`}>
                          {question.difficulty.charAt(0).toUpperCase() + question.difficulty.slice(1)}
                        </span>
                      </td>
                      <td style={{ fontSize: 12.5, color: 'var(--muted)' }}>
                        {question.supportedLanguages.join(', ')}
                      </td>
                    </tr>
                  )
                })
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  )
}

export default ArenaQuestionsPage

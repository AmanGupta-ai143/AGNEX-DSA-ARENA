import { Link, useParams } from 'react-router-dom'
import { useDocumentTitle } from '../hooks/useDocumentTitle.ts'
import DifficultyBreakdown from '../components/DifficultyBreakdown.tsx'
import EmptyState from '../components/EmptyState.tsx'
import ProgressBar from '../components/ProgressBar.tsx'
import SampleDataBadge from '../components/SampleDataBadge.tsx'
import { getSheetQuestionIds } from '../data/questions.ts'
import { findSheetById, SAMPLE_DATA_NOTICE, SAMPLE_TOTALS_NOTICE } from '../data/sheets.ts'
import { useProgress } from '../progress/useProgress.ts'
import { countCompleted, getSheetStats, getTopicQuestionCount } from '../utils/sheetStats.ts'

function SheetDetailPage() {
  const { sheetId } = useParams()
  const { source, completedIds } = useProgress()
  const sheet = findSheetById(sheetId)
  useDocumentTitle(sheet ? `${sheet.name} | AGNEX` : 'Sheet not found | AGNEX')

  if (!sheet) {
    return (
      <div className="page">
        <EmptyState
          title="Sheet not found"
          message="This sheet does not exist or the link is incorrect."
        >
          <Link to="/sheets" className="primary-button">
            Back to all sheets
          </Link>
        </EmptyState>
      </div>
    )
  }

  const { total, difficulty, completed, percent } = getSheetStats(
    sheet,
    countCompleted(getSheetQuestionIds(sheet), completedIds),
  )

  return (
    <div className="page sheet-detail">
      <Link to="/sheets" className="back-link">
        ← Back to all sheets
      </Link>

      <header className="page-header">
        <SampleDataBadge />
        <h1>{sheet.name}</h1>
        <p className="page-intro">{sheet.description}</p>
        <p className="sample-notice" role="note">
          {source === 'account' ? SAMPLE_TOTALS_NOTICE : SAMPLE_DATA_NOTICE}
        </p>
        {sheet.id === 'striver-a2z' && (
          <a
            href="https://takeuforward.org/prep-hub/strivers-a2z-dsa-sheet"
            target="_blank"
            rel="noopener noreferrer"
            className="primary-button"
          >
            Open Striver’s official sheet ↗
          </a>
        )}
      </header>

      <section className="detail-summary" aria-label="Sheet summary">
        <dl className="detail-stats">
          <div>
            <dt>Total questions</dt>
            <dd>{total}</dd>
          </div>
          <div>
            <dt>Topics</dt>
            <dd>{sheet.topics.length}</dd>
          </div>
          <div>
            <dt>Completed</dt>
            <dd>
              {completed} <span className="detail-stats__percent">({percent}%)</span>
            </dd>
          </div>
        </dl>

        <div className="detail-panel">
          <h2>Difficulty distribution</h2>
          <DifficultyBreakdown counts={difficulty} />
        </div>

        <div className="detail-panel">
          <h2>Your progress</h2>
          <ProgressBar percent={percent} label={`${sheet.name} progress`} />
        </div>
      </section>

      <section aria-labelledby="topics-heading">
        <h2 id="topics-heading" className="topics-heading">
          Topics
        </h2>

        <ul className="topic-list">
          {sheet.topics.map((topic) => (
            <li key={topic.id} className="topic-item">
              <div className="topic-item__header">
                <h3>
                  <Link
                    to={`/sheets/${sheet.id}/topics/${topic.id}`}
                    className="topic-item__link"
                  >
                    {topic.name}
                  </Link>
                </h3>
                <span className="topic-item__count">
                  {getTopicQuestionCount(topic)} questions
                </span>
              </div>
              <DifficultyBreakdown counts={topic.difficulty} compact />
            </li>
          ))}
        </ul>
      </section>
    </div>
  )
}

export default SheetDetailPage
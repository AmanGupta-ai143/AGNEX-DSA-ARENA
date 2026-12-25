import { useState } from 'react'
import { useNotes } from '../notes/useNotes.ts'
import { useProgress } from '../progress/useProgress.ts'
import type { QuestionPlatform, SheetQuestion } from '../types/sheet.ts'
import { getSafeQuestionUrl } from '../utils/safeUrl.ts'
import { DIFFICULTY_LABELS } from '../utils/sheetStats.ts'
import NoteEditor from './NoteEditor.tsx'

const PLATFORM_LABELS: Record<QuestionPlatform, string> = {
  leetcode: 'LeetCode',
  geeksforgeeks: 'GeeksforGeeks',
}

interface QuestionRowProps {
  question: SheetQuestion
  isCompleted: boolean
  isBookmarked: boolean
  onToggleCompleted: (id: string) => void
  onToggleBookmark: (id: string) => void
}

function QuestionRow({
  question,
  isCompleted,
  isBookmarked,
  onToggleCompleted,
  onToggleBookmark,
}: QuestionRowProps) {
  const { notes } = useNotes()
  const { source } = useProgress()
  const [isNoteOpen, setIsNoteOpen] = useState(false)
  const hasNote = notes.has(question.id)
  const noteEditorId = `note-${question.id}`
  const platform = PLATFORM_LABELS[question.platform]
  // Every external link goes through the validator, even mock ones.
  const safeUrl = question.url ? getSafeQuestionUrl(question.url) : null

  return (
    <li className={isCompleted ? 'question-row question-row--done' : 'question-row'}>
      <label className="question-row__check">
        <input
          type="checkbox"
          checked={isCompleted}
          onChange={() => onToggleCompleted(question.id)}
        />
        <span className="question-row__title">{question.title}</span>
      </label>

      <div className="question-row__meta">
        <span className={`difficulty-tag difficulty-tag--${question.difficulty}`}>
          {DIFFICULTY_LABELS[question.difficulty]}
        </span>
        <span className="question-row__platform">{platform}</span>
      </div>

      <div className="question-row__actions">
        <button
          type="button"
          className="icon-toggle"
          aria-pressed={isBookmarked}
          aria-label={`Bookmark ${question.title}`}
          onClick={() => onToggleBookmark(question.id)}
        >
          {isBookmarked ? 'Bookmarked' : 'Bookmark'}
        </button>

        <button
          type="button"
          className="icon-toggle"
          aria-expanded={isNoteOpen}
          aria-controls={isNoteOpen ? noteEditorId : undefined}
          aria-label={`${hasNote ? 'Edit note for' : 'Add note to'} ${question.title}`}
          onClick={() => setIsNoteOpen((open) => !open)}
        >
          {hasNote ? 'Edit note' : 'Add note'}
          {hasNote && <span className="note-dot" aria-hidden="true" />}
        </button>

        {safeUrl ? (
          <a
            href={safeUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="solve-link"
            aria-label={`Solve ${question.title} on ${platform} (opens in a new tab)`}
          >
            Solve
          </a>
        ) : (
          <span className="solve-link solve-link--disabled">Link not added yet</span>
        )}
      </div>

      {isNoteOpen && (
        <NoteEditor
          id={noteEditorId}
          questionId={question.id}
          questionTitle={question.title}
          isSavedToAccount={source === 'account'}
        />
      )}
    </li>
  )
}

export default QuestionRow

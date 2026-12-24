import { useEffect, useRef, useState } from 'react'
import type { FormEvent } from 'react'
import { useNotes } from '../notes/useNotes.ts'
import { NOTE_MAX_LENGTH } from '../utils/notes.ts'

interface NoteEditorProps {
  id: string
  questionId: string
  questionTitle: string
  /** True when notes are stored in the user's account (false = memory only). */
  isSavedToAccount: boolean
}

/** Plain-text note box. Text is only ever displayed as text, never as HTML. */
function NoteEditor({ id, questionId, questionTitle, isSavedToAccount }: NoteEditorProps) {
  const { notes, loadError, saveNote } = useNotes()
  const savedText = notes.get(questionId) ?? ''
  const [draft, setDraft] = useState(savedText)
  const [isPending, setIsPending] = useState(false)
  const [message, setMessage] = useState<{ kind: 'saved' | 'error'; text: string } | null>(null)
  const textareaRef = useRef<HTMLTextAreaElement>(null)

  // Opening the editor moves focus into the text box, with the cursor after
  // any existing text so typing continues the note instead of prefixing it.
  useEffect(() => {
    const box = textareaRef.current
    if (!box) return
    box.focus()
    box.setSelectionRange(box.value.length, box.value.length)
  }, [])

  const isDirty = draft.trim() !== savedText

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setIsPending(true)
    setMessage(null)
    const error = await saveNote(questionId, draft)
    setIsPending(false)
    if (error) {
      setMessage({ kind: 'error', text: error })
      return
    }
    setDraft((current) => current.trim())
    setMessage({ kind: 'saved', text: draft.trim() === '' ? 'Note removed.' : 'Note saved.' })
  }

  return (
    <form id={id} className="note-editor" onSubmit={handleSubmit}>
      <label htmlFor={`${id}-text`}>Your note for {questionTitle}</label>
      <textarea
        id={`${id}-text`}
        ref={textareaRef}
        value={draft}
        onChange={(event) => {
          setDraft(event.target.value)
          setMessage(null)
        }}
        maxLength={NOTE_MAX_LENGTH}
        rows={4}
        placeholder="Approach, patterns, mistakes to avoid..."
      />
      <div className="note-editor__footer">
        <span className="note-editor__count">
          {draft.length} / {NOTE_MAX_LENGTH}
        </span>
        <button type="submit" className="primary-button note-editor__save" disabled={!isDirty || isPending}>
          {isPending ? 'Saving...' : 'Save note'}
        </button>
      </div>
      {!isSavedToAccount && (
        <p className="form-hint">Not logged in: notes disappear when you refresh the page.</p>
      )}
      {loadError && <p className="form-hint">{loadError}</p>}
      <div role="status" aria-live="polite">
        {message?.kind === 'saved' && <p className="form-notice note-editor__message">{message.text}</p>}
      </div>
      <div role="alert">
        {message?.kind === 'error' && <p className="form-error note-editor__message">{message.text}</p>}
      </div>
    </form>
  )
}

export default NoteEditor

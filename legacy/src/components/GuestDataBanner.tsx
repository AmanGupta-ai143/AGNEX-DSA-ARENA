import { useState, useSyncExternalStore } from 'react'
import { useAuth } from '../auth/useAuth.ts'
import { QUESTION_INDEX } from '../data/questionIndex.ts'
import { guestStore } from '../guest/guestStore.ts'
import { useNotes } from '../notes/useNotes.ts'
import { formatMergeSummary } from '../progress/mergeGuest.ts'
import { useProgress } from '../progress/useProgress.ts'

const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`

/**
 * After login, offers to add what the person marked before logging in.
 * It asks first (rather than merging silently) so that on a shared computer
 * one person's browsing is never added to someone else's account.
 */
function GuestDataBanner() {
  const { user } = useAuth()
  const progress = useProgress()
  const notes = useNotes()
  const guest = useSyncExternalStore(guestStore.subscribe, guestStore.getSnapshot)
  const [isWorking, setIsWorking] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [result, setResult] = useState<string | null>(null)

  if (!user) return null

  if (result) {
    return (
      <div className="guest-banner" role="status">
        <p>{result}</p>
        <button type="button" className="secondary-button" onClick={() => setResult(null)}>
          OK
        </button>
      </div>
    )
  }

  // Count only things that still exist in the app.
  let completed = 0
  let bookmarked = 0
  for (const [id, flags] of guest.progress) {
    if (!QUESTION_INDEX.has(id)) continue
    if (flags.completed) completed += 1
    if (flags.bookmarked) bookmarked += 1
  }
  let noteCount = 0
  for (const [id, text] of guest.notes) if (QUESTION_INDEX.has(id) && text.trim() !== '') noteCount += 1
  if (completed + bookmarked + noteCount === 0) return null
  // Wait until the account's own data has loaded, so the merge can be planned correctly.
  if (progress.status !== 'ready' || notes.status !== 'ready') return null

  const parts: string[] = []
  if (completed) parts.push(plural(completed, 'completed question', 'completed questions'))
  if (bookmarked) parts.push(plural(bookmarked, 'bookmark', 'bookmarks'))
  if (noteCount) parts.push(plural(noteCount, 'note', 'notes'))
  const summary = parts.length > 1 ? `${parts.slice(0, -1).join(', ')} and ${parts[parts.length - 1]}` : parts[0]

  async function handleAdd() {
    setIsWorking(true)
    setError(null)
    try {
      const p = await progress.addGuestProgress(guest.progress)
      const n = await notes.addGuestNotes(guest.notes)
      guestStore.clear()
      setResult(formatMergeSummary({ ...p, ...n }))
    } catch (mergeError) {
      console.error('Failed to add guest data', mergeError)
      setError('Could not add it to your account. Nothing was lost, so you can try again.')
    } finally {
      setIsWorking(false)
    }
  }

  return (
    <section className="guest-banner" aria-label="Progress from before you logged in">
      <div>
        <p className="guest-banner__title">Add your progress from before you logged in?</p>
        <p>
          While browsing without an account you marked {summary}. Adding it keeps everything already in
          your account and never overwrites an existing note.
        </p>
        <div role="alert">{error && <p className="form-error guest-banner__error">{error}</p>}</div>
      </div>
      <div className="guest-banner__actions">
        <button type="button" className="primary-button" onClick={handleAdd} disabled={isWorking}>
          {isWorking ? 'Adding...' : 'Add to my account'}
        </button>
        <button type="button" className="secondary-button" onClick={() => guestStore.clear()} disabled={isWorking}>
          Discard
        </button>
      </div>
    </section>
  )
}

export default GuestDataBanner

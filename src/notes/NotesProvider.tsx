import { useCallback, useEffect, useMemo, useState } from 'react'
import type { ReactNode } from 'react'
import { useAuth } from '../auth/useAuth.ts'
import { supabase } from '../lib/supabase.ts'
import { normalizeNote } from '../utils/notes.ts'
import { NotesContext } from './notesContext.ts'
import type { NotesContextValue, NotesStatus } from './notesContext.ts'
import { fetchNotes, saveNote as saveNoteToDatabase } from './notesRepository.ts'

const LOAD_ERROR = 'Could not load your saved notes.'
const SAVE_ERROR = 'Could not save your note. Please try again.'

/** One store per identity (remounted via key on login/logout, so notes never leak between people). */
function NotesStore({ userId, children }: { userId: string | null; children: ReactNode }) {
  const [notes, setNotes] = useState<ReadonlyMap<string, string>>(new Map())
  const [status, setStatus] = useState<NotesStatus>(userId ? 'loading' : 'ready')
  const [loadError, setLoadError] = useState<string | null>(null)

  useEffect(() => {
    if (!userId || !supabase) return
    let active = true
    fetchNotes(supabase)
      .then((loaded) => {
        if (!active) return
        setNotes(loaded)
        setStatus('ready')
      })
      .catch((error: unknown) => {
        console.error('Failed to load notes', error)
        if (!active) return
        setLoadError(LOAD_ERROR)
        setStatus('ready')
      })
    return () => {
      active = false
    }
  }, [userId])

  const saveNote = useCallback(
    async (questionId: string, text: string): Promise<string | null> => {
      const body = normalizeNote(text)
      if (userId && supabase) {
        try {
          await saveNoteToDatabase(supabase, userId, questionId, body)
        } catch (error) {
          console.error('Failed to save note', error)
          return SAVE_ERROR
        }
      }
      setNotes((previous) => {
        const next = new Map(previous)
        if (body === null) next.delete(questionId)
        else next.set(questionId, body)
        return next
      })
      return null
    },
    [userId],
  )

  const value = useMemo<NotesContextValue>(
    () => ({ status, loadError, notes, saveNote }),
    [status, loadError, notes, saveNote],
  )
  return <NotesContext.Provider value={value}>{children}</NotesContext.Provider>
}

function NotesProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth()
  const userId = user?.id ?? null
  return (
    <NotesStore key={userId ?? 'guest'} userId={userId}>
      {children}
    </NotesStore>
  )
}

export default NotesProvider

import { useContext } from 'react'
import { NotesContext } from './notesContext.ts'
import type { NotesContextValue } from './notesContext.ts'

export function useNotes(): NotesContextValue {
  const value = useContext(NotesContext)
  if (!value) throw new Error('useNotes must be used inside <NotesProvider>')
  return value
}

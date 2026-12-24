import { createContext } from 'react'

export type NotesStatus = 'loading' | 'ready'

export interface NotesContextValue {
  status: NotesStatus
  /** Set when notes could not be loaded; saving may still work. */
  loadError: string | null
  /** question id -> note text. Always plain text. */
  notes: ReadonlyMap<string, string>
  /**
   * Saves (or clears, when the text is empty) a note. Resolves to an error
   * message for the person, or null on success. Guests keep notes in memory only.
   */
  saveNote: (questionId: string, text: string) => Promise<string | null>
}

export const NotesContext = createContext<NotesContextValue | null>(null)

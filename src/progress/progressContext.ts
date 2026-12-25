import { createContext } from 'react'

export type ProgressSource = 'account' | 'session'
export type ProgressStatus = 'loading' | 'ready'

export interface ProgressContextValue {
  /** 'account' = saved in the database; 'session' = in memory, lost on refresh. */
  source: ProgressSource
  status: ProgressStatus
  /** A short, user-safe message when saving or loading failed. */
  error: string | null
  completedIds: ReadonlySet<string>
  bookmarkedIds: ReadonlySet<string>
  toggleCompleted: (questionId: string) => void
  toggleBookmarked: (questionId: string) => void
}

export const ProgressContext = createContext<ProgressContextValue | null>(null)

import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import type { ReactNode } from 'react'
import { useAuth } from '../auth/useAuth.ts'
import { supabase } from '../lib/supabase.ts'
import { ProgressContext } from './progressContext.ts'
import type { ProgressContextValue, ProgressStatus } from './progressContext.ts'
import { fetchProgress, saveProgress } from './progressRepository.ts'
import type { ProgressFlags } from './progressRepository.ts'

const NO_FLAGS: ProgressFlags = { completed: false, bookmarked: false }
const SAVE_ERROR = 'Could not save your last change. Your progress was reloaded.'
const LOAD_ERROR = 'Could not load your saved progress. Please refresh the page.'

type FlagMap = ReadonlyMap<string, ProgressFlags>

function withFlags(map: FlagMap, questionId: string, flags: ProgressFlags): FlagMap {
  const next = new Map(map)
  if (flags.completed || flags.bookmarked) next.set(questionId, flags)
  else next.delete(questionId)
  return next
}

/**
 * Holds progress for ONE identity. It is remounted (via key) whenever the
 * user logs in or out, so state from one person can never leak to another.
 * With a userId, changes are saved to the database; without one they live
 * in memory only.
 */
function ProgressStore({ userId, children }: { userId: string | null; children: ReactNode }) {
  const [flags, setFlags] = useState<FlagMap>(new Map())
  const [status, setStatus] = useState<ProgressStatus>(userId ? 'loading' : 'ready')
  const [error, setError] = useState<string | null>(null)

  const flagsRef = useRef<FlagMap>(flags)
  // Saves run one after another so rapid clicks reach the database in order.
  const saveQueue = useRef<Promise<void>>(Promise.resolve())

  const apply = useCallback((next: FlagMap) => {
    flagsRef.current = next
    setFlags(next)
  }, [])

  useEffect(() => {
    if (!userId || !supabase) return
    let active = true
    fetchProgress(supabase)
      .then((loaded) => {
        if (!active) return
        apply(loaded)
        setStatus('ready')
      })
      .catch((loadError: unknown) => {
        console.error('Failed to load progress', loadError)
        if (!active) return
        setError(LOAD_ERROR)
        setStatus('ready')
      })
    return () => {
      active = false
    }
  }, [userId, apply])

  const toggle = useCallback(
    (questionId: string, field: keyof ProgressFlags) => {
      const current = flagsRef.current.get(questionId) ?? NO_FLAGS
      const updated = { ...current, [field]: !current[field] }
      apply(withFlags(flagsRef.current, questionId, updated))
      setError(null)

      if (!userId || !supabase) return
      const client = supabase
      saveQueue.current = saveQueue.current
        .then(() => saveProgress(client, userId, questionId, updated))
        .catch(async (saveError: unknown) => {
          console.error('Failed to save progress', saveError)
          try {
            apply(await fetchProgress(client))
          } catch {
            // Keep the optimistic state if even the reload fails.
          }
          setError(SAVE_ERROR)
        })
    },
    [userId, apply],
  )

  const value = useMemo<ProgressContextValue>(() => {
    const completedIds = new Set<string>()
    const bookmarkedIds = new Set<string>()
    for (const [id, f] of flags) {
      if (f.completed) completedIds.add(id)
      if (f.bookmarked) bookmarkedIds.add(id)
    }
    return {
      source: userId ? 'account' : 'session',
      status,
      error,
      completedIds,
      bookmarkedIds,
      toggleCompleted: (id) => toggle(id, 'completed'),
      toggleBookmarked: (id) => toggle(id, 'bookmarked'),
    }
  }, [flags, status, error, userId, toggle])

  return <ProgressContext.Provider value={value}>{children}</ProgressContext.Provider>
}

function ProgressProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth()
  const userId = user?.id ?? null
  return (
    <ProgressStore key={userId ?? 'guest'} userId={userId}>
      {children}
    </ProgressStore>
  )
}

export default ProgressProvider

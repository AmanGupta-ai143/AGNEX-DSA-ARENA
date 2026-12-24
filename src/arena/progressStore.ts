import { useCallback, useEffect, useState } from 'react'
import type { ArenaProgressMap, ArenaProgressRecord, ArenaQuestionStatus } from './types.ts'

const STORAGE_KEY = 'agnex-arena-progress-v1'
const CHANGE_EVENT = 'agnex-arena-progress-changed'

const DEFAULT_RECORD: ArenaProgressRecord = {
  status: 'not_started',
  bookmarked: false,
  needsRevision: false,
  updatedAt: '',
}

export function readArenaProgress(): ArenaProgressMap {
  if (typeof window === 'undefined') return {}
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    if (!raw) return {}
    const parsed: unknown = JSON.parse(raw)
    if (typeof parsed !== 'object' || parsed === null || Array.isArray(parsed)) return {}
    return parsed as ArenaProgressMap
  } catch {
    return {}
  }
}

function writeArenaProgress(next: ArenaProgressMap) {
  if (typeof window === 'undefined') return
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next))
    window.dispatchEvent(new Event(CHANGE_EVENT))
  } catch {
    // Ignore storage quota errors in restricted browser modes.
  }
}

export function getProgressRecord(
  map: ArenaProgressMap,
  questionId: string,
): ArenaProgressRecord {
  return map[questionId] ?? DEFAULT_RECORD
}

export function toStatusMap(map: ArenaProgressMap): Record<string, ArenaQuestionStatus> {
  const out: Record<string, ArenaQuestionStatus> = {}
  for (const [id, rec] of Object.entries(map)) {
    out[id] = rec.status
  }
  return out
}

/**
 * Local browser store for Phase 2 question status, bookmarks, and revision flags.
 * Phase 6 integrates this with authenticated Supabase persistence and separates
 * manual marks from judge-verified submissions.
 */
export function useArenaProgress() {
  const [progress, setProgress] = useState<ArenaProgressMap>(() => readArenaProgress())

  useEffect(() => {
    function sync() {
      setProgress(readArenaProgress())
    }
    window.addEventListener(CHANGE_EVENT, sync)
    window.addEventListener('storage', sync)
    return () => {
      window.removeEventListener(CHANGE_EVENT, sync)
      window.removeEventListener('storage', sync)
    }
  }, [])

  const updateRecord = useCallback(
    (questionId: string, updater: (prev: ArenaProgressRecord) => ArenaProgressRecord) => {
      const current = readArenaProgress()
      const prev = getProgressRecord(current, questionId)
      const updated = { ...updater(prev), updatedAt: new Date().toISOString() }
      const next: Record<string, ArenaProgressRecord> = { ...current }
      if (updated.status === 'not_started' && !updated.bookmarked && !updated.needsRevision) {
        delete next[questionId]
      } else {
        next[questionId] = updated
      }
      writeArenaProgress(next)
      setProgress(next)
    },
    [],
  )

  const cycleStatus = useCallback(
    (questionId: string) => {
      updateRecord(questionId, (prev) => {
        const nextStatus: ArenaQuestionStatus =
          prev.status === 'not_started'
            ? 'attempted'
            : prev.status === 'attempted'
              ? 'solved'
              : 'not_started'
        return { ...prev, status: nextStatus }
      })
    },
    [updateRecord],
  )

  const toggleBookmark = useCallback(
    (questionId: string) => {
      updateRecord(questionId, (prev) => ({ ...prev, bookmarked: !prev.bookmarked }))
    },
    [updateRecord],
  )

  const toggleRevision = useCallback(
    (questionId: string) => {
      updateRecord(questionId, (prev) => ({ ...prev, needsRevision: !prev.needsRevision }))
    },
    [updateRecord],
  )

  return {
    progress,
    statusMap: toStatusMap(progress),
    cycleStatus,
    toggleBookmark,
    toggleRevision,
  }
}

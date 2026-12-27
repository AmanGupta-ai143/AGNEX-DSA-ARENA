import { useCallback, useMemo, useSyncExternalStore } from 'react'
import { useAuth } from '../auth/useAuth.ts'
import { supabase } from '../lib/supabase.ts'
import type { ArenaProgressMap, ArenaProgressRecord, ArenaQuestionStatus } from './types.ts'

const STORAGE_KEY = 'agnex-arena-progress-v1'
const CHANGE_EVENT = 'agnex-arena-progress-changed'

const DEFAULT_RECORD: ArenaProgressRecord = {
  status: 'not_started',
  bookmarked: false,
  needsRevision: false,
  updatedAt: '',
}

// Guests and each account use separate keys, so one student's data never reaches another.
const keyFor = (userId?: string) => (userId ? `${STORAGE_KEY}:${userId}` : STORAGE_KEY)

function readRaw(key: string): string {
  try {
    return window.localStorage.getItem(key) ?? ''
  } catch {
    return ''
  }
}

function parse(raw: string): ArenaProgressMap {
  try {
    const value: unknown = JSON.parse(raw || '{}')
    if (typeof value !== 'object' || value === null || Array.isArray(value)) return {}
    return value as ArenaProgressMap
  } catch {
    return {}
  }
}

function writeArenaProgress(key: string, next: ArenaProgressMap) {
  try {
    window.localStorage.setItem(key, JSON.stringify(next))
    window.dispatchEvent(new Event(CHANGE_EVENT))
  } catch {
    // Ignore storage quota errors in restricted browser modes.
  }
}

function subscribe(notify: () => void) {
  window.addEventListener(CHANGE_EVENT, notify)
  window.addEventListener('storage', notify)
  return () => {
    window.removeEventListener(CHANGE_EVENT, notify)
    window.removeEventListener('storage', notify)
  }
}

const isNewer = (a: ArenaProgressRecord, b?: ArenaProgressRecord) =>
  !b || Date.parse(a.updatedAt) > Date.parse(b.updatedAt)

async function upload(userId: string, map: ArenaProgressMap) {
  const rows = Object.entries(map).map(([questionId, rec]) => ({
    user_id: userId,
    question_id: questionId,
    status: rec.status,
    bookmarked: rec.bookmarked,
    needs_revision: rec.needsRevision,
    verification_source: 'manual',
    updated_at: rec.updatedAt || new Date().toISOString(),
  }))
  if (!supabase || rows.length === 0) return true
  const { error } = await supabase.from('arena_user_progress').upsert(rows)
  return !error
}

/** Downloads the account's progress, keeps the newer copy of each record, uploads the rest. */
export async function syncArenaProgress(userId: string): Promise<boolean> {
  if (!supabase) return true
  const { data, error } = await supabase
    .from('arena_user_progress')
    .select('question_id,status,bookmarked,needs_revision,updated_at')
    .eq('user_id', userId)
  if (error) return false
  const key = keyFor(userId)
  const local = parse(readRaw(key))
  const remote: Record<string, ArenaProgressRecord> = {}
  for (const row of data) {
    remote[row.question_id] = {
      status: row.status,
      bookmarked: row.bookmarked,
      needsRevision: row.needs_revision,
      updatedAt: row.updated_at,
    }
  }
  const merged: Record<string, ArenaProgressRecord> = { ...remote }
  const unsent: Record<string, ArenaProgressRecord> = {}
  for (const [id, rec] of Object.entries(local)) {
    if (isNewer(rec, remote[id])) merged[id] = unsent[id] = rec
  }
  writeArenaProgress(key, merged)
  return upload(userId, unsent)
}

/** Records saved while signed out. */
export function useGuestProgressCount() {
  return Object.keys(parse(useSyncExternalStore(subscribe, () => readRaw(STORAGE_KEY)))).length
}

export async function importGuestProgress(userId: string): Promise<boolean> {
  const key = keyFor(userId)
  const merged: Record<string, ArenaProgressRecord> = { ...parse(readRaw(key)) }
  for (const [id, rec] of Object.entries(parse(readRaw(STORAGE_KEY)))) {
    if (isNewer(rec, merged[id])) merged[id] = rec
  }
  writeArenaProgress(key, merged)
  if (!(await upload(userId, merged))) return false
  window.localStorage.removeItem(STORAGE_KEY)
  window.dispatchEvent(new Event(CHANGE_EVENT))
  return true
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
  const userId = useAuth().user?.id
  const key = keyFor(userId)
  const raw = useSyncExternalStore(subscribe, () => readRaw(key))
  const progress = useMemo(() => parse(raw), [raw])

  const updateRecord = useCallback(
    (questionId: string, updater: (prev: ArenaProgressRecord) => ArenaProgressRecord) => {
      const current = parse(readRaw(key))
      const prev = getProgressRecord(current, questionId)
      const updated = { ...updater(prev), updatedAt: new Date().toISOString() }
      // Cleared records are kept, so clearing also reaches other devices.
      writeArenaProgress(key, { ...current, [questionId]: updated })
      // A failed upload is retried by the next sync.
      if (userId) void upload(userId, { [questionId]: updated })
    },
    [key, userId],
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

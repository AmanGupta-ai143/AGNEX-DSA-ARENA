import { useCallback, useEffect, useState } from 'react'
import { useAuth } from '../auth/useAuth.ts'
import { supabase } from '../lib/supabase.ts'
import type { EditorLanguage } from './starterCode.ts'
import type { ArenaAttemptOutcome, ArenaAttemptRecord, ArenaNoteRecord } from './types.ts'

const NOTES_KEY = 'agnex-arena-notes-v1'
const ATTEMPTS_KEY = 'agnex-arena-attempts-v1'
const STUDY_EVENT = 'agnex-arena-study-changed'
const MAX_NOTE_LENGTH = 4000
const MAX_LOCAL_ATTEMPTS = 250

export function readLocalNotes(): Record<string, ArenaNoteRecord> {
  if (typeof window === 'undefined') return {}
  try {
    const raw = window.localStorage.getItem(NOTES_KEY)
    if (!raw) return {}
    const parsed: unknown = JSON.parse(raw)
    return typeof parsed === 'object' && parsed !== null && !Array.isArray(parsed)
      ? (parsed as Record<string, ArenaNoteRecord>)
      : {}
  } catch {
    return {}
  }
}

function writeLocalNotes(notes: Record<string, ArenaNoteRecord>) {
  if (typeof window === 'undefined') return
  try {
    window.localStorage.setItem(NOTES_KEY, JSON.stringify(notes))
    window.dispatchEvent(new Event(STUDY_EVENT))
  } catch {
    // Ignore storage quota errors in restricted browsing modes.
  }
}

export function readLocalAttempts(): ArenaAttemptRecord[] {
  if (typeof window === 'undefined') return []
  try {
    const raw = window.localStorage.getItem(ATTEMPTS_KEY)
    if (!raw) return []
    const parsed: unknown = JSON.parse(raw)
    return Array.isArray(parsed) ? (parsed as ArenaAttemptRecord[]) : []
  } catch {
    return []
  }
}

function writeLocalAttempts(attempts: ArenaAttemptRecord[]) {
  if (typeof window === 'undefined') return
  try {
    window.localStorage.setItem(ATTEMPTS_KEY, JSON.stringify(attempts.slice(0, MAX_LOCAL_ATTEMPTS)))
    window.dispatchEvent(new Event(STUDY_EVENT))
  } catch {
    // Ignore storage quota errors.
  }
}

export function normalizeNoteBody(body: string): string {
  return body.trim().slice(0, MAX_NOTE_LENGTH)
}

export function createManualAttempt(
  questionId: string,
  language: EditorLanguage,
  outcome: 'attempted' | 'solved_manual',
  note?: string,
): ArenaAttemptRecord {
  const cleanedNote = note?.trim().slice(0, 500)
  return {
    id:
      typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
        ? crypto.randomUUID()
        : `att-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    questionId,
    language,
    outcome,
    verificationSource: 'manual',
    ...(cleanedNote ? { note: cleanedNote } : {}),
    createdAt: new Date().toISOString(),
  }
}

export function formatOutcomeLabel(outcome: ArenaAttemptOutcome): string {
  switch (outcome) {
    case 'accepted':
      return 'Accepted (Judge)'
    case 'rejected':
      return 'Rejected (Judge)'
    case 'solved_manual':
      return 'Marked Solved (Manual)'
    case 'attempted':
      return 'Attempt Logged (Manual)'
  }
}

/**
 * Manages personal problem notes and attempt history.
 * - Signed out / unconfigured: persists strictly in localStorage.
 * - Signed in with Supabase: reads/writes RLS-protected `arena_user_notes` and
 *   `arena_attempt_history` (`verification_source = 'manual'` only).
 */
export function useArenaStudy(questionId?: string) {
  const { user } = useAuth()
  const userId = user?.id
  const cloud = userId ? supabase : null

  const [notesMap, setNotesMap] = useState<Record<string, ArenaNoteRecord>>(() => readLocalNotes())
  const [attempts, setAttempts] = useState<ArenaAttemptRecord[]>(() => readLocalAttempts())
  const [syncError, setSyncError] = useState('')

  useEffect(() => {
    function syncLocal() {
      if (!cloud) {
        setNotesMap(readLocalNotes())
        setAttempts(readLocalAttempts())
      }
    }
    window.addEventListener(STUDY_EVENT, syncLocal)
    window.addEventListener('storage', syncLocal)
    return () => {
      window.removeEventListener(STUDY_EVENT, syncLocal)
      window.removeEventListener('storage', syncLocal)
    }
  }, [cloud])

  useEffect(() => {
    if (!cloud || !userId) return
    let active = true
    void Promise.all([
      cloud.from('arena_user_notes').select('questionId:question_id,body,updatedAt:updated_at'),
      cloud
        .from('arena_attempt_history')
        .select(
          'id,questionId:question_id,language,outcome,verificationSource:verification_source,note,createdAt:created_at',
        )
        .order('created_at', { ascending: false })
        .limit(MAX_LOCAL_ATTEMPTS),
    ]).then(([notesRes, attemptsRes]) => {
      if (!active) return
      if (notesRes.error || attemptsRes.error) {
        setSyncError('Could not sync notes/history. Run migration 0004_arena_progress.sql in Supabase.')
        return
      }
      const nextNotes: Record<string, ArenaNoteRecord> = {}
      for (const row of (notesRes.data ?? []) as ArenaNoteRecord[]) {
        nextNotes[row.questionId] = row
      }
      setNotesMap(nextNotes)
      setAttempts((attemptsRes.data ?? []) as ArenaAttemptRecord[])
      setSyncError('')
    })
    return () => {
      active = false
    }
  }, [cloud, userId])

  const saveNote = useCallback(
    async (targetQuestionId: string, rawBody: string): Promise<boolean> => {
      setSyncError('')
      const body = normalizeNoteBody(rawBody)
      const now = new Date().toISOString()

      if (cloud && userId) {
        if (!body) {
          const { error } = await cloud
            .from('arena_user_notes')
            .delete()
            .eq('question_id', targetQuestionId)
          if (error) {
            setSyncError('Could not delete note from your account.')
            return false
          }
          setNotesMap((prev) => {
            const copy = { ...prev }
            delete copy[targetQuestionId]
            return copy
          })
          return true
        }
        const { error } = await cloud
          .from('arena_user_notes')
          .upsert(
            { user_id: userId, question_id: targetQuestionId, body, updated_at: now },
            { onConflict: 'user_id,question_id' },
          )
        if (error) {
          setSyncError('Could not save note to your account.')
          return false
        }
        setNotesMap((prev) => ({
          ...prev,
          [targetQuestionId]: { questionId: targetQuestionId, body, updatedAt: now },
        }))
        return true
      }

      const current = readLocalNotes()
      if (!body) {
        delete current[targetQuestionId]
      } else {
        current[targetQuestionId] = { questionId: targetQuestionId, body, updatedAt: now }
      }
      writeLocalNotes(current)
      setNotesMap(current)
      return true
    },
    [cloud, userId],
  )

  const logAttempt = useCallback(
    async (
      targetQuestionId: string,
      language: EditorLanguage,
      outcome: 'attempted' | 'solved_manual',
      note?: string,
    ): Promise<boolean> => {
      setSyncError('')
      const entry = createManualAttempt(targetQuestionId, language, outcome, note)

      if (cloud && userId) {
        const { error } = await cloud.from('arena_attempt_history').insert({
          id: entry.id,
          user_id: userId,
          question_id: entry.questionId,
          language: entry.language,
          outcome: entry.outcome,
          verification_source: 'manual',
          note: entry.note ?? null,
        })
        if (error) {
          setSyncError('Could not log attempt to your account.')
          return false
        }
        setAttempts((prev) => [entry, ...prev].slice(0, MAX_LOCAL_ATTEMPTS))
        return true
      }

      const next = [entry, ...readLocalAttempts()].slice(0, MAX_LOCAL_ATTEMPTS)
      writeLocalAttempts(next)
      setAttempts(next)
      return true
    },
    [cloud, userId],
  )

  const deleteAttempt = useCallback(
    async (attemptId: string): Promise<boolean> => {
      setSyncError('')
      if (cloud && userId) {
        const { error } = await cloud
          .from('arena_attempt_history')
          .delete()
          .eq('id', attemptId)
          .eq('verification_source', 'manual')
        if (error) {
          setSyncError('Could not remove attempt from your account.')
          return false
        }
        setAttempts((prev) => prev.filter((item) => item.id !== attemptId))
        return true
      }

      const next = readLocalAttempts().filter((item) => item.id !== attemptId)
      writeLocalAttempts(next)
      setAttempts(next)
      return true
    },
    [cloud, userId],
  )

  const currentNote = questionId ? notesMap[questionId] : undefined
  const questionAttempts = questionId
    ? attempts.filter((item) => item.questionId === questionId)
    : attempts

  return {
    isCloud: Boolean(cloud),
    syncError,
    notesMap,
    currentNote,
    attempts,
    questionAttempts,
    saveNote,
    logAttempt,
    deleteAttempt,
  }
}

import { useEffect, useSyncExternalStore } from 'react'
import { supabase } from './supabase.ts'

// One key per browser, so two tabs count as one student.
function visitorKey(): string {
  const fresh = Math.random().toString(36).slice(2)
  try {
    const saved = localStorage.getItem('agnex-visitor')
    if (saved) return saved
    localStorage.setItem('agnex-visitor', fresh)
  } catch {
    // Storage is blocked: use a key for this visit only.
  }
  return fresh
}

let channel: ReturnType<NonNullable<typeof supabase>['channel']> | null = null
let joined = false
let solving = false
let count = 0
const listeners = new Set<() => void>()

function setCount(next: number) {
  count = next
  listeners.forEach((notify) => notify())
}

function connect() {
  if (!supabase || channel) return
  const room = supabase.channel('solving-now', { config: { presence: { key: visitorKey() } } })
  channel = room
  room
    .on('presence', { event: 'sync' }, () => setCount(Object.keys(room.presenceState()).length))
    .subscribe((status) => {
      joined = status === 'SUBSCRIBED'
      if (!joined) setCount(0)
      else if (solving) void room.track({})
    })
}

function subscribe(listener: () => void) {
  listeners.add(listener)
  connect()
  return () => {
    listeners.delete(listener)
  }
}

export function useSolvingCount() {
  return useSyncExternalStore(subscribe, () => count)
}

/** Counts this visitor as solving while the calling page is open. */
export function useTrackSolving() {
  useEffect(() => {
    solving = true
    connect()
    if (joined) void channel?.track({})
    return () => {
      solving = false
      if (joined) void channel?.untrack()
    }
  }, [])
}

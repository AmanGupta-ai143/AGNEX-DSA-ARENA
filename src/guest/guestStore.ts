import type { ProgressFlags } from '../progress/progressRepository.ts'

export interface GuestSnapshot {
  progress: ReadonlyMap<string, ProgressFlags>
  notes: ReadonlyMap<string, string>
}

const EMPTY: GuestSnapshot = { progress: new Map(), notes: new Map() }

let snapshot: GuestSnapshot = EMPTY
const listeners = new Set<() => void>()

function emit(): void {
  for (const listener of listeners) listener()
}

/**
 * Remembers what a visitor marked while logged out, in memory only, so it
 * survives the switch to a logged-in session within the same page visit.
 * A full page refresh clears it, as the interface already warns.
 * Shaped for React's useSyncExternalStore.
 */
export const guestStore = {
  getSnapshot: (): GuestSnapshot => snapshot,
  subscribe(listener: () => void): () => void {
    listeners.add(listener)
    return () => listeners.delete(listener)
  },
  setProgress(progress: ReadonlyMap<string, ProgressFlags>): void {
    snapshot = { ...snapshot, progress }
    emit()
  },
  setNotes(notes: ReadonlyMap<string, string>): void {
    snapshot = { ...snapshot, notes }
    emit()
  },
  clear(): void {
    if (snapshot === EMPTY) return
    snapshot = EMPTY
    emit()
  },
}

import { afterEach, describe, expect, it, vi } from 'vitest'
import { guestStore } from './guestStore.ts'

afterEach(() => guestStore.clear())

describe('guestStore', () => {
  it('holds progress and notes and notifies subscribers', () => {
    const listener = vi.fn()
    const unsubscribe = guestStore.subscribe(listener)
    guestStore.setProgress(new Map([['q1', { completed: true, bookmarked: false }]]))
    guestStore.setNotes(new Map([['q1', 'hi']]))
    expect(guestStore.getSnapshot().progress.size).toBe(1)
    expect(guestStore.getSnapshot().notes.get('q1')).toBe('hi')
    expect(listener).toHaveBeenCalledTimes(2)
    unsubscribe()
    guestStore.clear()
    expect(listener).toHaveBeenCalledTimes(2)
  })
  it('clear() empties it and keeps a stable snapshot when already empty', () => {
    guestStore.setNotes(new Map([['q1', 'x']]))
    guestStore.clear()
    const first = guestStore.getSnapshot()
    expect(first.notes.size).toBe(0)
    guestStore.clear()
    expect(guestStore.getSnapshot()).toBe(first)
  })
})

import type { SupabaseClient } from '@supabase/supabase-js'
import { describe, expect, it } from 'vitest'
import { fetchNotes, saveNote } from './notesRepository.ts'

function fakeClient(rowCount = 0, failWith?: Error) {
  const calls: { op?: string; range?: [number, number]; row?: unknown; eq: [string, string][]; table?: string }[] = []
  const rows = Array.from({ length: rowCount }, (_, i) => ({ question_id: 'q' + String(i).padStart(4, '0'), body: 'note ' + i }))
  const client = {
    from: (table: string) => {
      const call = { eq: [] as [string, string][], table } as (typeof calls)[number]
      calls.push(call)
      const chain = {
        select: () => chain,
        order: () => chain,
        range: (a: number, b: number) => {
          call.range = [a, b]
          return Promise.resolve({ data: rows.slice(a, b + 1), error: null })
        },
        delete: () => ((call.op = 'delete'), chain),
        eq: (k: string, v: string) => {
          call.eq.push([k, v])
          return call.eq.length === 2 ? Promise.resolve({ error: null }) : chain
        },
        upsert: (row: unknown) => ((call.op = 'upsert'), (call.row = row), Promise.resolve({ error: failWith ?? null })),
      }
      return chain
    },
  }
  return { client: client as unknown as SupabaseClient, calls }
}

describe('fetchNotes', () => {
  it('reads all pages from the notes table', async () => {
    const { client, calls } = fakeClient(1500)
    const notes = await fetchNotes(client)
    expect(notes.size).toBe(1500)
    expect(calls.map((c) => c.range)).toEqual([[0, 999], [1000, 1999]])
    expect(calls[0].table).toBe('user_notes')
    expect(notes.get('q0002')).toBe('note 2')
  })
})

describe('saveNote', () => {
  it('upserts a note with the owner id', async () => {
    const { client, calls } = fakeClient()
    await saveNote(client, 'u1', 'qa', 'hello')
    expect(calls[0]).toMatchObject({ op: 'upsert', table: 'user_notes', row: { user_id: 'u1', question_id: 'qa', body: 'hello' } })
  })
  it('deletes when the note was cleared', async () => {
    const { client, calls } = fakeClient()
    await saveNote(client, 'u1', 'qa', null)
    expect(calls[0].op).toBe('delete')
    expect(calls[0].eq).toEqual([['user_id', 'u1'], ['question_id', 'qa']])
  })
  it('throws on database errors', async () => {
    const { client } = fakeClient(0, new Error('boom'))
    await expect(saveNote(client, 'u', 'q', 'x')).rejects.toThrow('boom')
  })
})

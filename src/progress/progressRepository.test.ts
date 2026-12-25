import type { SupabaseClient } from '@supabase/supabase-js'
import { describe, expect, it } from 'vitest'
import { fetchProgress, saveProgress } from './progressRepository.ts'

interface Call {
  op?: string
  range?: [number, number]
  row?: unknown
  options?: unknown
  eq: [string, string][]
}

function fakeClient(rowCount = 0, failWith?: Error) {
  const calls: Call[] = []
  const rows = Array.from({ length: rowCount }, (_, i) => ({
    question_id: 'q' + String(i).padStart(4, '0'),
    completed: true,
    bookmarked: i % 2 === 0,
  }))
  const client = {
    from: () => {
      const call: Call = { eq: [] }
      calls.push(call)
      const chain = {
        select: () => chain,
        order: () => chain,
        range: (a: number, b: number) => {
          call.range = [a, b]
          return Promise.resolve({ data: rows.slice(a, b + 1), error: null })
        },
        delete: () => {
          call.op = 'delete'
          return chain
        },
        eq: (k: string, v: string) => {
          call.eq.push([k, v])
          return call.eq.length === 2 ? Promise.resolve({ error: null }) : chain
        },
        upsert: (row: unknown, options: unknown) => {
          call.op = 'upsert'
          call.row = row
          call.options = options
          return Promise.resolve({ error: failWith ?? null })
        },
      }
      return chain
    },
  }
  return { client: client as unknown as SupabaseClient, calls }
}

describe('fetchProgress', () => {
  it('reads every page (Supabase caps each request at 1000 rows)', async () => {
    const { client, calls } = fakeClient(2500)
    const map = await fetchProgress(client)
    expect(map.size).toBe(2500)
    expect(calls.map((c) => c.range)).toEqual([[0, 999], [1000, 1999], [2000, 2999]])
    expect(map.get('q0001')).toEqual({ completed: true, bookmarked: false })
  })
})

describe('saveProgress', () => {
  it('upserts when at least one flag is set', async () => {
    const { client, calls } = fakeClient()
    await saveProgress(client, 'u1', 'qa', { completed: true, bookmarked: false })
    expect(calls[0].op).toBe('upsert')
    expect(calls[0].row).toEqual({ user_id: 'u1', question_id: 'qa', completed: true, bookmarked: false })
    expect(calls[0].options).toEqual({ onConflict: 'user_id,question_id' })
  })
  it('deletes the row when both flags are cleared', async () => {
    const { client, calls } = fakeClient()
    await saveProgress(client, 'u1', 'qa', { completed: false, bookmarked: false })
    expect(calls[0].op).toBe('delete')
    expect(calls[0].eq).toEqual([['user_id', 'u1'], ['question_id', 'qa']])
  })
  it('throws when the database reports an error', async () => {
    const { client } = fakeClient(0, new Error('boom'))
    await expect(saveProgress(client, 'u', 'q', { completed: true, bookmarked: false })).rejects.toThrow('boom')
  })
})

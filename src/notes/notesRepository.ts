import type { SupabaseClient } from '@supabase/supabase-js'

interface NoteRow {
  question_id: string
  body: string
}

const PAGE_SIZE = 1000

/** Reads every note the signed-in user owns (Row Level Security does the scoping). */
export async function fetchNotes(client: SupabaseClient): Promise<Map<string, string>> {
  const notes = new Map<string, string>()
  for (let from = 0; ; from += PAGE_SIZE) {
    const { data, error } = await client
      .from('user_notes')
      .select('question_id, body')
      .order('question_id')
      .range(from, from + PAGE_SIZE - 1)
    if (error) throw error
    const rows = (data ?? []) as NoteRow[]
    for (const row of rows) notes.set(row.question_id, row.body)
    if (rows.length < PAGE_SIZE) break
  }
  return notes
}

/** Saves a note, or deletes it when `body` is null (the note was cleared). */
export async function saveNote(
  client: SupabaseClient,
  userId: string,
  questionId: string,
  body: string | null,
): Promise<void> {
  if (body === null) {
    const { error } = await client
      .from('user_notes')
      .delete()
      .eq('user_id', userId)
      .eq('question_id', questionId)
    if (error) throw error
    return
  }
  const { error } = await client
    .from('user_notes')
    .upsert({ user_id: userId, question_id: questionId, body }, { onConflict: 'user_id,question_id' })
  if (error) throw error
}

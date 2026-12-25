import type { SupabaseClient } from '@supabase/supabase-js'

export interface ProgressFlags {
  completed: boolean
  bookmarked: boolean
}

interface ProgressRow extends ProgressFlags {
  question_id: string
}

// Supabase returns at most 1000 rows per request, so we read in pages.
const PAGE_SIZE = 1000

/** Reads every progress row the signed-in user owns (Row Level Security does the scoping). */
export async function fetchProgress(
  client: SupabaseClient,
): Promise<Map<string, ProgressFlags>> {
  const progress = new Map<string, ProgressFlags>()

  for (let from = 0; ; from += PAGE_SIZE) {
    const { data, error } = await client
      .from('user_progress')
      .select('question_id, completed, bookmarked')
      .order('question_id')
      .range(from, from + PAGE_SIZE - 1)

    if (error) throw error

    const rows = (data ?? []) as ProgressRow[]
    for (const row of rows) {
      progress.set(row.question_id, {
        completed: row.completed,
        bookmarked: row.bookmarked,
      })
    }
    if (rows.length < PAGE_SIZE) break
  }

  return progress
}

/**
 * Saves one question's flags. A row with both flags false carries no
 * information (the database rejects it), so it is deleted instead.
 */
export async function saveProgress(
  client: SupabaseClient,
  userId: string,
  questionId: string,
  flags: ProgressFlags,
): Promise<void> {
  if (!flags.completed && !flags.bookmarked) {
    const { error } = await client
      .from('user_progress')
      .delete()
      .eq('user_id', userId)
      .eq('question_id', questionId)
    if (error) throw error
    return
  }

  const { error } = await client.from('user_progress').upsert(
    {
      user_id: userId,
      question_id: questionId,
      completed: flags.completed,
      bookmarked: flags.bookmarked,
    },
    { onConflict: 'user_id,question_id' },
  )
  if (error) throw error
}

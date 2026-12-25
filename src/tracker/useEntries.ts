import { useEffect, useState } from 'react'
import { useAuth } from '../auth/useAuth.ts'
import { supabase } from '../lib/supabase.ts'
import { upsert, type Entry } from './progress.ts'

const KEY = 'agnex-tracker'
const TABLE = 'student_question_progress'

function readLocal(): Entry[] {
  try {
    const data: unknown = JSON.parse(localStorage.getItem(KEY) ?? '[]')
    return Array.isArray(data) ? (data as Entry[]) : []
  } catch {
    return []
  }
}

/** Signed in: the student's own Supabase rows. Signed out: this browser only. */
export function useEntries() {
  const { user } = useAuth()
  const userId = user?.id
  const cloud = userId ? supabase : null
  const [entries, setEntries] = useState<Entry[]>(() => (userId ? [] : readLocal()))
  const [loading, setLoading] = useState(Boolean(cloud))
  const [error, setError] = useState('')

  useEffect(() => {
    if (!cloud) return
    let live = true
    void cloud
      .from(TABLE)
      .select('url,title,platform,status,sheets,solvedAt:solved_at')
      .order('updated_at', { ascending: false })
      .then(({ data, error }) => {
        if (!live) return
        if (error) setError('Could not load your progress. Refresh to try again.')
        else setEntries(data as Entry[])
        setLoading(false)
      })
    return () => {
      live = false
    }
  }, [cloud])

  async function save(next: Entry): Promise<boolean> {
    setError('')
    const list = upsert(entries, next)
    try {
      if (cloud) {
        const { solvedAt, ...row } = list[0]
        const { error } = await cloud
          .from(TABLE)
          .upsert(
            { ...row, user_id: userId, solved_at: solvedAt, updated_at: new Date().toISOString() },
            { onConflict: 'user_id,url' },
          )
        if (error) throw error
      } else localStorage.setItem(KEY, JSON.stringify(list))
    } catch {
      setError('Could not save. Nothing was changed.')
      return false
    }
    setEntries(list)
    return true
  }

  async function remove(url: string) {
    setError('')
    const list = entries.filter((e) => e.url !== url)
    try {
      if (cloud) {
        const { error } = await cloud.from(TABLE).delete().eq('url', url)
        if (error) throw error
      } else localStorage.setItem(KEY, JSON.stringify(list))
      setEntries(list)
    } catch {
      setError('Could not remove it. Try again.')
    }
  }

  /** Copies this browser's entries to the account. Rows already in the account win. */
  async function importLocal() {
    if (!cloud) return
    setError('')
    const rows = readLocal().map(({ solvedAt, ...row }) => ({ ...row, user_id: userId, solved_at: solvedAt }))
    const { error } = await cloud.from(TABLE).upsert(rows, { onConflict: 'user_id,url', ignoreDuplicates: true })
    if (error) return setError('Could not import. Your browser copy is unchanged.')
    localStorage.removeItem(KEY)
    window.location.reload()
  }

  const pending = cloud ? readLocal().length : 0

  return { entries, loading, error, save, remove, importLocal, pending, isCloud: Boolean(cloud) }
}

import { createClient } from '@supabase/supabase-js'

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY

export function isValidSupabaseUrl(value: string | undefined): value is string {
  if (!value) return false
  try {
    const parsed = new URL(value.trim())
    return parsed.protocol === 'https:' || parsed.protocol === 'http:'
  } catch {
    return false
  }
}

/**
 * True only when both public settings are present and the URL is valid.
 * When false, the app runs safely without accounts instead of crashing at boot.
 */
export const isSupabaseConfigured = Boolean(
  isValidSupabaseUrl(supabaseUrl) && supabaseAnonKey?.trim(),
)

/** The anon key is public by design; data is protected by Row Level Security. */
export const supabase = isSupabaseConfigured
  ? // PKCE: email links carry a one-time code instead of session tokens in the URL.
    createClient(supabaseUrl.trim(), supabaseAnonKey.trim(), { auth: { flowType: 'pkce' } })
  : null

import { createClient } from '@supabase/supabase-js'

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY

/**
 * True only when both public settings are present. When false, the app
 * runs exactly as before (no accounts).
 */
export const isSupabaseConfigured = Boolean(supabaseUrl && supabaseAnonKey)

/** The anon key is public by design; data is protected by Row Level Security. */
export const supabase = isSupabaseConfigured
  ? // PKCE: email links carry a one-time code instead of session tokens in the URL.
    createClient(supabaseUrl, supabaseAnonKey, { auth: { flowType: 'pkce' } })
  : null

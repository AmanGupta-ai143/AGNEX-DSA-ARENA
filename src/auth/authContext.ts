import { createContext } from 'react'
import type { User } from '@supabase/supabase-js'

export type AuthResult =
  | { ok: true; needsEmailConfirmation?: boolean }
  | { ok: false; message: string }

export interface AuthContextValue {
  /** False when no Supabase settings are present: accounts are unavailable. */
  isConfigured: boolean
  user: User | null
  /** True while the saved session is being checked on first load. */
  isLoading: boolean
  signIn: (email: string, password: string) => Promise<AuthResult>
  signUp: (email: string, password: string) => Promise<AuthResult>
  signOut: () => Promise<void>
  /** Always reports success for unknown emails, so it cannot reveal who has an account. */
  requestPasswordReset: (email: string) => Promise<AuthResult>
  /** Needs a signed-in session (a normal login, or one opened from a reset link). */
  updatePassword: (password: string) => Promise<AuthResult>
}

export const AuthContext = createContext<AuthContextValue | null>(null)

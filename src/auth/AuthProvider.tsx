import { useCallback, useEffect, useMemo, useState } from 'react'
import type { ReactNode } from 'react'
import type { User } from '@supabase/supabase-js'
import { isSupabaseConfigured, supabase } from '../lib/supabase.ts'
import { AuthContext } from './authContext.ts'
import type { AuthContextValue, AuthResult } from './authContext.ts'

const GENERIC_ERROR = 'Something went wrong. Please try again.'
const UNAVAILABLE = 'Accounts are not available right now.'

interface AuthState {
  user: User | null
  isLoading: boolean
}

function AuthProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<AuthState>({
    user: null,
    isLoading: isSupabaseConfigured,
  })

  useEffect(() => {
    if (!supabase) return
    let active = true

    supabase.auth.getSession().then(({ data }) => {
      if (active) setState({ user: data.session?.user ?? null, isLoading: false })
    })

    const { data } = supabase.auth.onAuthStateChange((_event, session) => {
      setState({ user: session?.user ?? null, isLoading: false })
    })

    return () => {
      active = false
      data.subscription.unsubscribe()
    }
  }, [])

  const signIn = useCallback(async (email: string, password: string): Promise<AuthResult> => {
    if (!supabase) return { ok: false, message: UNAVAILABLE }
    const { error } = await supabase.auth.signInWithPassword({ email, password })
    if (error) {
      // Same message for unknown email and wrong password: no account enumeration.
      const isCredentials = error.code === 'invalid_credentials' || error.status === 400
      return { ok: false, message: isCredentials ? 'Incorrect email or password.' : GENERIC_ERROR }
    }
    return { ok: true }
  }, [])

  const signUp = useCallback(async (email: string, password: string): Promise<AuthResult> => {
    if (!supabase) return { ok: false, message: UNAVAILABLE }
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: { emailRedirectTo: `${window.location.origin}/login` },
    })
    if (error) {
      const message =
        error.code === 'weak_password'
          ? 'Choose a stronger password (at least 8 characters).'
          : GENERIC_ERROR
      return { ok: false, message }
    }
    // No session yet means the project requires email confirmation first.
    return { ok: true, needsEmailConfirmation: !data.session }
  }, [])

  const requestPasswordReset = useCallback(async (email: string): Promise<AuthResult> => {
    if (!supabase) return { ok: false, message: UNAVAILABLE }
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/reset-password`,
    })
    if (error?.status === 429) {
      return { ok: false, message: 'Too many requests. Please wait a few minutes and try again.' }
    }
    // Any other outcome looks identical to the visitor (no account enumeration).
    return { ok: true }
  }, [])

  const updatePassword = useCallback(async (password: string): Promise<AuthResult> => {
    if (!supabase) return { ok: false, message: UNAVAILABLE }
    const { error } = await supabase.auth.updateUser({ password })
    if (error) {
      if (error.code === 'weak_password') {
        return { ok: false, message: 'Choose a stronger password (at least 8 characters).' }
      }
      if (error.code === 'same_password') {
        return { ok: false, message: 'Choose a password you are not already using.' }
      }
      return { ok: false, message: GENERIC_ERROR }
    }
    return { ok: true }
  }, [])

  const signOut = useCallback(async () => {
    if (!supabase) return
    await supabase.auth.signOut()
  }, [])

  const value = useMemo<AuthContextValue>(
    () => ({
      isConfigured: isSupabaseConfigured,
      user: state.user,
      isLoading: state.isLoading,
      signIn,
      signUp,
      signOut,
      requestPasswordReset,
      updatePassword,
    }),
    [state, signIn, signUp, signOut, requestPasswordReset, updatePassword],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export default AuthProvider

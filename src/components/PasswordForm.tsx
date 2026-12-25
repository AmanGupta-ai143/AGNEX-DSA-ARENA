import { useState } from 'react'
import type { FormEvent } from 'react'
import type { AuthResult } from '../auth/authContext.ts'

interface PasswordFormProps {
  idPrefix: string
  submitLabel: string
  onSubmit: (password: string) => Promise<AuthResult>
  onSuccess: () => void
}

/** New-password form with a confirmation field (catches typos before submitting). */
function PasswordForm({ idPrefix, submitLabel, onSubmit, onSuccess }: PasswordFormProps) {
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [isPending, setIsPending] = useState(false)

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError(null)
    if (password !== confirm) {
      setError('The two passwords do not match.')
      return
    }
    setIsPending(true)
    const result = await onSubmit(password)
    setIsPending(false)
    if (!result.ok) {
      setError(result.message)
      return
    }
    setPassword('')
    setConfirm('')
    onSuccess()
  }

  return (
    <form className="auth-form" onSubmit={handleSubmit}>
      <div className="form-field">
        <label htmlFor={`${idPrefix}-password`}>New password</label>
        <input
          id={`${idPrefix}-password`}
          type="password"
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          autoComplete="new-password"
          minLength={8}
          maxLength={72}
          required
        />
        <p className="form-hint">Use at least 8 characters.</p>
      </div>

      <div className="form-field">
        <label htmlFor={`${idPrefix}-confirm`}>Confirm new password</label>
        <input
          id={`${idPrefix}-confirm`}
          type="password"
          value={confirm}
          onChange={(event) => setConfirm(event.target.value)}
          autoComplete="new-password"
          minLength={8}
          maxLength={72}
          required
        />
      </div>

      <div role="alert" aria-live="assertive">
        {error && <p className="form-error">{error}</p>}
      </div>

      <button type="submit" className="primary-button auth-form__submit" disabled={isPending}>
        {isPending ? 'Please wait...' : submitLabel}
      </button>
    </form>
  )
}

export default PasswordForm

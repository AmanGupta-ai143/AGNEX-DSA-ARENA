import { useContext } from 'react'
import { ProgressContext } from './progressContext.ts'
import type { ProgressContextValue } from './progressContext.ts'

export function useProgress(): ProgressContextValue {
  const value = useContext(ProgressContext)
  if (!value) throw new Error('useProgress must be used inside <ProgressProvider>')
  return value
}

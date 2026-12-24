import type { ReactNode } from 'react'

interface EmptyStateProps {
  title: string
  message: string
  children?: ReactNode
}

function EmptyState({ title, message, children }: EmptyStateProps) {
  return (
    <div className="empty-state">
      <h2>{title}</h2>
      <p>{message}</p>
      {children}
    </div>
  )
}

export default EmptyState

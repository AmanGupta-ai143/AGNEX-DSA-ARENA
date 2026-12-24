import { Component } from 'react'
import type { ErrorInfo, ReactNode } from 'react'

interface ErrorBoundaryState {
  hasError: boolean
}

/**
 * Last line of defence: if rendering ever crashes, show a calm message
 * instead of a blank white page. Plain <a>/<button> are used on purpose,
 * because the router itself may be what failed.
 */
class ErrorBoundary extends Component<{ children: ReactNode }, ErrorBoundaryState> {
  state: ErrorBoundaryState = { hasError: false }

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true }
  }

  componentDidCatch(error: Error, info: ErrorInfo): void {
    console.error('Unexpected application error', error, info.componentStack)
  }

  render() {
    if (!this.state.hasError) return this.props.children
    return (
      <div className="crash-screen" role="alert">
        <h1>Something went wrong</h1>
        <p>An unexpected error stopped this page from loading.</p>
        <div className="crash-screen__actions">
          <button type="button" className="primary-button" onClick={() => window.location.reload()}>
            Reload the page
          </button>
          <a href="/" className="secondary-button">
            Go to home
          </a>
        </div>
      </div>
    )
  }
}

export default ErrorBoundary

import { Link } from 'react-router-dom'
import { useDocumentTitle } from '../hooks/useDocumentTitle.ts'
import EmptyState from '../components/EmptyState.tsx'

function NotFoundPage() {
  useDocumentTitle('Page not found | AGNEX')
  return (
    <div className="page">
      <EmptyState
        title="Page not found"
        message="The page you are looking for does not exist."
      >
        <Link to="/" className="primary-button">
          Go to home
        </Link>
      </EmptyState>
    </div>
  )
}

export default NotFoundPage

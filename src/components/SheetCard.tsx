import type { SheetResource } from '../types/sheet.ts'

function SheetCard({ sheet }: { sheet: SheetResource }) {
  return (
    <article className="sheet-card">
      <p className="sheet-card__total">
        <strong>{sheet.totalQuestions ?? '—'}</strong>
        <span>{sheet.totalQuestions === null ? 'Count not confirmed' : 'Questions'}</span>
      </p>

      <h2>{sheet.name}</h2>
      <p className="sheet-card__creator">By {sheet.creator}</p>

      {sheet.url ? (
        <a
          className="sheet-card__action sheet-card__link"
          href={sheet.url}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`Visit Original Sheet: ${sheet.name} (opens in a new tab)`}
        >
          Visit Original Sheet <span aria-hidden="true">↗</span>
        </a>
      ) : (
        <p className="sheet-card__action sheet-card__pending">Link not verified yet</p>
      )}
    </article>
  )
}

export default SheetCard

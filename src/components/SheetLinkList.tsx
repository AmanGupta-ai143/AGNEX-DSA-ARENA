import { Link } from 'react-router-dom'
import { SHEETS } from '../data/sheets.ts'

/** Names on the landing page; each opens the directory. */
function SheetLinkList() {
  return (
    <ul className="sheet-links" aria-label="Available DSA sheets">
      {SHEETS.map((sheet) => (
        <li key={sheet.id}>
          <Link to="/sheets">
            <span>{sheet.name}</span>
            <span className="sheet-links__go" aria-hidden="true">
              View
            </span>
          </Link>
        </li>
      ))}
    </ul>
  )
}

export default SheetLinkList

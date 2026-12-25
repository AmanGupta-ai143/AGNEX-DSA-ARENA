import SheetCard from '../components/SheetCard.tsx'
import { SHEETS } from '../data/sheets.ts'
import { useDocumentTitle } from '../hooks/useDocumentTitle.ts'

function SheetsPage() {
  useDocumentTitle('Explore DSA Sheets | AGNEX')
  return (
    <div className="page">
      <header className="page-header">
        <h1>Explore DSA Sheets</h1>
        <p className="page-intro">
          Discover popular DSA preparation resources from leading educators and platforms. Choose a
          sheet and continue your preparation on its original website.
        </p>
      </header>

      <ul className="sheet-grid">
        {SHEETS.map((sheet) => (
          <li key={sheet.id}>
            <SheetCard sheet={sheet} />
          </li>
        ))}
      </ul>
    </div>
  )
}

export default SheetsPage

interface SheetSearchProps {
  value: string
  onChange: (value: string) => void
}

function SheetSearch({ value, onChange }: SheetSearchProps) {
  return (
    <div className="sheet-search">
      <label htmlFor="sheet-search-input" className="sr-only">
        Search sheets by name
      </label>
      <input
        id="sheet-search-input"
        type="search"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder="Search sheets by name"
        autoComplete="off"
        maxLength={60}
      />
    </div>
  )
}

export default SheetSearch

import { SHEET_FILTERS } from '../data/sheetFilters.ts'
import type { SheetFilterId } from '../types/sheet.ts'
import ChipGroup from './ChipGroup.tsx'

interface SheetFiltersProps {
  activeFilter: SheetFilterId
  onChange: (filter: SheetFilterId) => void
}

function SheetFilters({ activeFilter, onChange }: SheetFiltersProps) {
  return (
    <ChipGroup
      label="Filter sheets"
      options={SHEET_FILTERS}
      activeId={activeFilter}
      onChange={onChange}
    />
  )
}

export default SheetFilters

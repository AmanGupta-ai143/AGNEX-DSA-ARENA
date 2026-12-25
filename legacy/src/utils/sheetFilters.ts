import type { DsaSheet, SheetFilterId } from '../types/sheet.ts'

/** Case-insensitive name search combined with a category filter. */
export function filterSheets(
  sheets: readonly DsaSheet[],
  query: string,
  filterId: SheetFilterId,
): DsaSheet[] {
  const normalizedQuery = query.trim().toLowerCase()

  return sheets.filter((sheet) => {
    const matchesCategory =
      filterId === 'all' || sheet.categories.includes(filterId)
    const matchesQuery =
      normalizedQuery === '' ||
      sheet.name.toLowerCase().includes(normalizedQuery)
    return matchesCategory && matchesQuery
  })
}

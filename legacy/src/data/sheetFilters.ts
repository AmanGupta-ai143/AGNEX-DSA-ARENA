import type { SheetFilterOption } from '../types/sheet.ts'

export const SHEET_FILTERS: readonly SheetFilterOption[] = [
  { id: 'all', label: 'All Sheets' },
  { id: 'beginner', label: 'Beginner Friendly' },
  { id: 'interview', label: 'Interview Preparation' },
  { id: 'topic-wise', label: 'Topic-wise Learning' },
]

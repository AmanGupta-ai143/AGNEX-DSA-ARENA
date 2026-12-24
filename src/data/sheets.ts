import type { SheetResource } from '../types/sheet.ts'

/** Counts and links last checked on 23 December 2026. They can change. */
export const SHEETS: readonly SheetResource[] = [
  {
    id: 'striver-a2z',
    name: 'Striver A2Z DSA Sheet',
    creator: 'Striver (Take U Forward)',
    totalQuestions: 495,
    url: 'https://takeuforward.org/prep-hub/strivers-a2z-dsa-sheet',
  },
  {
    id: 'striver-sde', // unchanged so saved progress keeps its tag
    name: 'Striver’s 180 – Master DSA Patterns',
    creator: 'Striver (Take U Forward)',
    totalQuestions: 179,
    url: 'https://takeuforward.org/prep-hub/strivers-180-master-dsa-patterns',
  },
  {
    id: 'love-babbar-450',
    name: 'Love Babbar 450 DSA Sheet',
    creator: 'Love Babbar',
    totalQuestions: 450,
    url: 'https://drive.google.com/file/d/1FMdN_OCfOI0iAeDlqswCiC2DZzD4nPsb/view',
  },
  {
    id: 'neetcode-150',
    name: 'NeetCode 150',
    creator: 'NeetCode',
    totalQuestions: 150,
    url: 'https://neetcode.io/practice/practice/neetcode150',
  },
  {
    id: 'apna-college',
    name: 'Apna College DSA Sheet',
    creator: 'Apna College',
    totalQuestions: 190,
    url: 'https://dsa.apnacollege.in/',
  },
]

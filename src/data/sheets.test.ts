import { describe, expect, it } from 'vitest'
import { SHEETS } from './sheets.ts'

describe('sheet directory', () => {
  it('lists five sheets with unique ids', () => {
    expect(new Set(SHEETS.map((sheet) => sheet.id)).size).toBe(5)
  })

  it('only links to https addresses', () => {
    for (const { url } of SHEETS) {
      if (url !== null) expect(new URL(url).protocol).toBe('https:')
    }
  })
})

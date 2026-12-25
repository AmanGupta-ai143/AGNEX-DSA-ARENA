import { describe, expect, it } from 'vitest'
import { getSafeRedirectPath } from './safeRedirect.ts'

describe('getSafeRedirectPath', () => {
  it('allows plain paths on this site', () => {
    expect(getSafeRedirectPath('?next=/account')).toBe('/account')
  })
  it('falls back to /sheets when missing', () => {
    expect(getSafeRedirectPath('')).toBe('/sheets')
  })
  it.each(['https://evil.com', '//evil.com', '/\\evil.com', 'javascript:alert(1)', 'evil.com', '/a\nb'])(
    'blocks open redirect %j',
    (bad) => {
      expect(getSafeRedirectPath('?next=' + encodeURIComponent(bad))).toBe('/sheets')
    },
  )
})

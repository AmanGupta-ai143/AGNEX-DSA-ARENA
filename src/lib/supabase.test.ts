import { describe, expect, it } from 'vitest'
import { isValidSupabaseUrl } from './supabase.ts'

describe('isValidSupabaseUrl', () => {
  it('accepts http and https URLs', () => {
    expect(isValidSupabaseUrl('https://example.supabase.co')).toBe(true)
    expect(isValidSupabaseUrl('http://localhost:54321')).toBe(true)
  })

  it('rejects empty, malformed, and non-http values', () => {
    expect(isValidSupabaseUrl(undefined)).toBe(false)
    expect(isValidSupabaseUrl('')).toBe(false)
    expect(isValidSupabaseUrl('your-project-url')).toBe(false)
    expect(isValidSupabaseUrl('ftp://example.com')).toBe(false)
    expect(isValidSupabaseUrl('javascript:alert(1)')).toBe(false)
  })
})

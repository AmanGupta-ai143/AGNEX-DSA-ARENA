const DEFAULT_REDIRECT = '/sheets'

/**
 * Reads ?next= from a query string and returns it only if it is a plain
 * path on this site. Anything else (other sites, protocol tricks) falls back
 * to the default, which prevents open-redirect attacks after login.
 */
export function getSafeRedirectPath(search: string): string {
  const next = new URLSearchParams(search).get('next')
  if (!next) return DEFAULT_REDIRECT
  if (!next.startsWith('/')) return DEFAULT_REDIRECT
  if (next.startsWith('//') || next.startsWith('/\\')) return DEFAULT_REDIRECT
  for (const char of next) {
    if (char.charCodeAt(0) < 32) return DEFAULT_REDIRECT // control characters
  }
  return next
}

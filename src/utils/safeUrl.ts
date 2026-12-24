/**
 * Validation for external question links (LeetCode, GeeksforGeeks, ...).
 *
 * NOT used by the UI yet: this phase has no question links. It exists so
 * that when links are added, they pass through one strict check first and
 * values like `javascript:alert(1)` can never reach an href.
 */
const ALLOWED_QUESTION_HOSTS: ReadonlySet<string> = new Set([
  'leetcode.com',
  'www.geeksforgeeks.org',
  'neetcode.io',
  'takeuforward.org',
])

/** Returns a normalised https URL if it is allowed, otherwise null. */
export function getSafeQuestionUrl(rawUrl: string): string | null {
  try {
    const url = new URL(rawUrl)
    if (url.protocol !== 'https:') return null
    if (url.username !== '' || url.password !== '') return null
    if (!ALLOWED_QUESTION_HOSTS.has(url.hostname)) return null
    return url.href
  } catch {
    return null
  }
}

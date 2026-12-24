export type Status = 'solved' | 'attempted' | 'revision'
export type Platform = 'leetcode' | 'geeksforgeeks' | 'code360'

export interface Entry {
  url: string
  title: string
  platform: Platform
  status: Status
  sheets: string[]
  solvedAt: string | null
}

export const PLATFORM_NAMES: Record<Platform, string> = {
  leetcode: 'LeetCode',
  geeksforgeeks: 'GeeksforGeeks',
  code360: 'Code360',
}

/** One identity per problem, so different forms of a link never count twice. */
export function parseProblemUrl(raw: string): { url: string; platform: Platform } | null {
  let u: URL
  try {
    u = new URL(raw.trim())
  } catch {
    return null
  }
  if (u.protocol !== 'https:') return null
  const host = u.hostname.replace(/^(www|practice)\./, '')
  const slug = /^\/(?:problems|(?:code360|studio)\/problems)\/([\w-]+)/.exec(u.pathname)?.[1]?.toLowerCase()
  if (!slug) return null
  if (host === 'leetcode.com') return { url: `https://leetcode.com/problems/${slug}`, platform: 'leetcode' }
  if (host === 'geeksforgeeks.org')
    return { url: `https://www.geeksforgeeks.org/problems/${slug}`, platform: 'geeksforgeeks' }
  if (host === 'naukri.com' || host === 'codingninjas.com')
    return { url: `https://www.naukri.com/code360/problems/${slug}`, platform: 'code360' }
  return null
}

/** Adds or replaces by URL. The first solved date is kept. */
export function upsert(list: Entry[], next: Entry, now = new Date()): Entry[] {
  const old = list.find((e) => e.url === next.url)
  const solvedAt = next.status === 'attempted' ? null : (old?.solvedAt ?? now.toISOString())
  return [{ ...next, solvedAt }, ...list.filter((e) => e.url !== next.url)]
}

/** "Need revision" counts as solved only if it was solved before being flagged. */
export const isSolved = (e: Entry) => e.solvedAt !== null

export function sheetProgress(list: Entry[], sheetId: string, total: number | null) {
  const solved = list.filter((e) => isSolved(e) && e.sheets.includes(sheetId)).length
  if (total === null) return { solved, remaining: null, percent: null }
  return {
    solved,
    remaining: Math.max(total - solved, 0),
    percent: Math.min(Math.round((solved / total) * 1000) / 10, 100),
  }
}

/** Solves per local day, oldest first, ending today. */
export function dailyCounts(list: Entry[], days: number, today = new Date()) {
  return Array.from({ length: days }, (_, i) => {
    const day = new Date(today.getFullYear(), today.getMonth(), today.getDate() - (days - 1 - i))
    const key = day.toDateString()
    const count = list.filter((e) => e.solvedAt && new Date(e.solvedAt).toDateString() === key).length
    return { key, count }
  })
}

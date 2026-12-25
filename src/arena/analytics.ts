import { findArenaQuestionById } from './questions.ts'
import type {
  ArenaAttemptRecord,
  ArenaDifficulty,
  ArenaProgressMap,
  ArenaPublicQuestion,
  ArenaQuestionStatus,
  ArenaStageMeta,
} from './types.ts'

export interface ActivityDay {
  key: string // YYYY-MM-DD
  label: string
  count: number
  level: 0 | 1 | 2 | 3 | 4
}

export interface StreakStats {
  currentStreak: number
  longestStreak: number
  activeDaysTotal: number
}

export interface RecentActivityItem {
  id: string
  questionId: string
  title: string
  slug: string
  difficulty: ArenaDifficulty
  label: string
  timestamp: string
}

export interface RevisionRecommendation {
  question: ArenaPublicQuestion
  reason: string
}

export interface StageCompletionStat {
  stage: ArenaStageMeta
  total: number
  solved: number
  attempted: number
  percent: number
}

function toLocalDateKey(date: Date): string {
  const y = date.getFullYear()
  const m = String(date.getMonth() + 1).padStart(2, '0')
  const d = String(date.getDate()).padStart(2, '0')
  return `${y}-${m}-${d}`
}

function collectActivityCounts(
  progress: ArenaProgressMap,
  attempts: readonly ArenaAttemptRecord[],
): Map<string, number> {
  const counts = new Map<string, number>()

  for (const rec of Object.values(progress)) {
    if (!rec.updatedAt) continue
    if (rec.status === 'not_started' && !rec.bookmarked && !rec.needsRevision) continue
    const dt = new Date(rec.updatedAt)
    if (Number.isNaN(dt.getTime())) continue
    const key = toLocalDateKey(dt)
    counts.set(key, (counts.get(key) ?? 0) + 1)
  }

  for (const att of attempts) {
    const dt = new Date(att.createdAt)
    if (Number.isNaN(dt.getTime())) continue
    const key = toLocalDateKey(dt)
    counts.set(key, (counts.get(key) ?? 0) + 1)
  }

  return counts
}

export function computeActivityHeatmap(
  progress: ArenaProgressMap,
  attempts: readonly ArenaAttemptRecord[],
  days = 84,
  today = new Date(),
): ActivityDay[] {
  const counts = collectActivityCounts(progress, attempts)
  const result: ActivityDay[] = []

  for (let i = days - 1; i >= 0; i -= 1) {
    const dt = new Date(today.getFullYear(), today.getMonth(), today.getDate() - i)
    const key = toLocalDateKey(dt)
    const count = counts.get(key) ?? 0
    const level: 0 | 1 | 2 | 3 | 4 =
      count === 0 ? 0 : count === 1 ? 1 : count <= 3 ? 2 : count <= 5 ? 3 : 4
    result.push({
      key,
      label: dt.toLocaleDateString(undefined, { month: 'short', day: 'numeric' }),
      count,
      level,
    })
  }

  return result
}

export function computeStreaks(
  progress: ArenaProgressMap,
  attempts: readonly ArenaAttemptRecord[],
  today = new Date(),
): StreakStats {
  const counts = collectActivityCounts(progress, attempts)
  const activeKeys = Array.from(counts.keys()).sort()
  if (activeKeys.length === 0) {
    return { currentStreak: 0, longestStreak: 0, activeDaysTotal: 0 }
  }

  // Longest streak across all active days
  let longest = 1
  let run = 1
  for (let i = 1; i < activeKeys.length; i += 1) {
    const prev = new Date(`${activeKeys[i - 1]}T00:00:00`)
    const curr = new Date(`${activeKeys[i]}T00:00:00`)
    const diffDays = Math.round((curr.getTime() - prev.getTime()) / 86_400_000)
    if (diffDays === 1) {
      run += 1
      if (run > longest) longest = run
    } else if (diffDays > 1) {
      run = 1
    }
  }

  // Current streak: counts consecutive days ending today (or yesterday if today has no activity yet)
  const todayKey = toLocalDateKey(today)
  const yesterday = new Date(today.getFullYear(), today.getMonth(), today.getDate() - 1)
  const yesterdayKey = toLocalDateKey(yesterday)

  let current = 0
  let cursor: Date | null = counts.has(todayKey)
    ? new Date(today.getFullYear(), today.getMonth(), today.getDate())
    : counts.has(yesterdayKey)
      ? yesterday
      : null

  while (cursor) {
    const key = toLocalDateKey(cursor)
    if (!counts.has(key)) break
    current += 1
    cursor = new Date(cursor.getFullYear(), cursor.getMonth(), cursor.getDate() - 1)
  }

  return {
    currentStreak: current,
    longestStreak: Math.max(longest, current),
    activeDaysTotal: activeKeys.length,
  }
}

export function computeRecentActivity(
  progress: ArenaProgressMap,
  attempts: readonly ArenaAttemptRecord[],
  limit = 6,
): RecentActivityItem[] {
  const items: RecentActivityItem[] = []

  for (const att of attempts) {
    const q = findArenaQuestionById(att.questionId)
    if (!q) continue
    const label =
      att.outcome === 'accepted'
        ? 'Accepted (Judge)'
        : att.outcome === 'rejected'
          ? 'Rejected (Judge)'
          : att.outcome === 'solved_manual'
            ? `Solved (${att.language})`
            : `Attempted (${att.language})`
    items.push({
      id: `att-${att.id}`,
      questionId: q.id,
      title: q.title,
      slug: q.slug,
      difficulty: q.difficulty,
      label,
      timestamp: att.createdAt,
    })
  }

  for (const [qId, rec] of Object.entries(progress)) {
    if (!rec.updatedAt) continue
    if (rec.status === 'not_started' && !rec.bookmarked && !rec.needsRevision) continue
    const q = findArenaQuestionById(qId)
    if (!q) continue
    const label =
      rec.status === 'solved'
        ? 'Marked Solved'
        : rec.status === 'attempted'
          ? 'Marked Attempted'
          : rec.needsRevision
            ? 'Flagged for Revision'
            : 'Bookmarked'
    items.push({
      id: `prog-${qId}-${rec.updatedAt}`,
      questionId: q.id,
      title: q.title,
      slug: q.slug,
      difficulty: q.difficulty,
      label,
      timestamp: rec.updatedAt,
    })
  }

  return items
    .sort((a, b) => b.timestamp.localeCompare(a.timestamp))
    .slice(0, limit)
}

export function computeRevisionRecommendations(
  questions: readonly ArenaPublicQuestion[],
  progress: ArenaProgressMap,
  limit = 5,
): RevisionRecommendation[] {
  const recs: RevisionRecommendation[] = []
  const seen = new Set<string>()

  // 1. Explicitly flagged for revision
  for (const q of questions) {
    if (recs.length >= limit) break
    if (progress[q.id]?.needsRevision) {
      recs.push({ question: q, reason: 'Flagged for revision' })
      seen.add(q.id)
    }
  }

  // 2. Attempted but not yet solved
  for (const q of questions) {
    if (recs.length >= limit) break
    if (!seen.has(q.id) && progress[q.id]?.status === 'attempted') {
      recs.push({ question: q, reason: 'Attempted — finish solving' })
      seen.add(q.id)
    }
  }

  // 3. Bookmarked but unsolved
  for (const q of questions) {
    if (recs.length >= limit) break
    const rec = progress[q.id]
    if (!seen.has(q.id) && rec?.bookmarked && rec.status !== 'solved') {
      recs.push({ question: q, reason: 'Bookmarked for practice' })
      seen.add(q.id)
    }
  }

  return recs
}

export function computeStageCompletion(
  stages: readonly ArenaStageMeta[],
  questions: readonly ArenaPublicQuestion[],
  statusMap: Readonly<Record<string, ArenaQuestionStatus>>,
): StageCompletionStat[] {
  return stages.map((stage) => {
    const stageQuestions = questions.filter((q) => q.topicId === stage.id)
    const total = stageQuestions.length
    let solved = 0
    let attempted = 0
    for (const q of stageQuestions) {
      const st = statusMap[q.id] ?? 'not_started'
      if (st === 'solved') solved += 1
      else if (st === 'attempted') attempted += 1
    }
    const percent = total === 0 ? 0 : Math.round((solved / total) * 100)
    return { stage, total, solved, attempted, percent }
  })
}

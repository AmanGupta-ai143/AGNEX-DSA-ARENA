import type { DifficultyCounts } from '../types/sheet.ts'
import {
  DIFFICULTY_LABELS,
  DIFFICULTY_LEVELS,
  sumDifficulty,
} from '../utils/sheetStats.ts'

interface DifficultyBreakdownProps {
  counts: DifficultyCounts
  /** Smaller text and a thinner bar, used inside topic rows. */
  compact?: boolean
}

/**
 * A proportional bar plus a text legend. The bar is decoration only;
 * the legend carries the numbers, so colour is never the only signal.
 */
function DifficultyBreakdown({ counts, compact = false }: DifficultyBreakdownProps) {
  const total = sumDifficulty(counts)

  return (
    <div className={compact ? 'difficulty difficulty--compact' : 'difficulty'}>
      <div className="difficulty__bar" aria-hidden="true">
        {total > 0 &&
          DIFFICULTY_LEVELS.filter((level) => counts[level] > 0).map((level) => (
            <span
              key={level}
              className={`difficulty__segment difficulty__segment--${level}`}
              style={{ flexGrow: counts[level] }}
            />
          ))}
      </div>

      <ul className="difficulty__legend" aria-label="Difficulty distribution">
        {DIFFICULTY_LEVELS.map((level) => (
          <li key={level}>
            <span
              className={`difficulty__dot difficulty__dot--${level}`}
              aria-hidden="true"
            />
            {DIFFICULTY_LABELS[level]} <strong>{counts[level]}</strong>
          </li>
        ))}
      </ul>
    </div>
  )
}

export default DifficultyBreakdown

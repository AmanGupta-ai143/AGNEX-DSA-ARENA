import type { ArenaDifficulty } from '../../arena/types.ts'

const DIFFICULTY_LABELS: Record<ArenaDifficulty, string> = {
  easy: 'Easy',
  medium: 'Medium',
  hard: 'Hard',
}

interface ArenaDifficultyBadgeProps {
  difficulty: ArenaDifficulty
}

/** Accessible difficulty badge displaying both color and text label. */
function ArenaDifficultyBadge({ difficulty }: ArenaDifficultyBadgeProps) {
  return (
    <span className={`arena-badge arena-badge--${difficulty}`}>
      {DIFFICULTY_LABELS[difficulty]}
    </span>
  )
}

export default ArenaDifficultyBadge

import { useSolvingCount } from '../lib/solvingPresence.ts'

export default function LiveSolvers() {
  const count = useSolvingCount()
  if (count === 0) return null

  return (
    <p className="live-solvers">
      <span className="live-solvers-dot" aria-hidden="true" />
      {count === 1 ? '1 student' : `${count} students`} solving now
    </p>
  )
}

interface ProgressBarProps {
  percent: number
  label: string
}

/** Accessible progress bar: screen readers get the label and the value. */
function ProgressBar({ percent, label }: ProgressBarProps) {
  const safePercent = Math.min(Math.max(percent, 0), 100)

  return (
    <div
      className="progress-bar"
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={safePercent}
    >
      <div className="progress-bar__fill" style={{ width: `${safePercent}%` }} />
    </div>
  )
}

export default ProgressBar

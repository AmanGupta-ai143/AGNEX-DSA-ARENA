export type FeatureIconName = 'sheets'

const PATHS: Record<FeatureIconName, string> = {
  sheets: 'M4 5h16M4 12h16M4 19h10',
}

/** Simple stroked icons; decorative, so hidden from screen readers. */
function FeatureIcon({ name }: { name: FeatureIconName }) {
  return (
    <span className="feature-icon" aria-hidden="true">
      <svg
        width="22"
        height="22"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d={PATHS[name]} />
      </svg>
    </span>
  )
}

export default FeatureIcon

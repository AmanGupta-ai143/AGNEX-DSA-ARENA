import type { ArenaNavId } from '../types.ts'

/** Minimal monochrome inline SVG icons matching existing FeatureIcon style. */
export function ArenaNavIcon({ name }: { name: ArenaNavId }) {
  const shared = {
    width: 15,
    height: 15,
    viewBox: '0 0 24 24',
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: 2,
    strokeLinecap: 'round' as const,
    strokeLinejoin: 'round' as const,
    'aria-hidden': true,
  }

  switch (name) {
    case 'dashboard':
      return (
        <svg {...shared}>
          <rect x="3" y="3" width="7" height="9" rx="1.5" />
          <rect x="14" y="3" width="7" height="5" rx="1.5" />
          <rect x="14" y="12" width="7" height="9" rx="1.5" />
          <rect x="3" y="16" width="7" height="5" rx="1.5" />
        </svg>
      )
    case 'questions':
      return (
        <svg {...shared}>
          <path d="M9 6h11" />
          <path d="M9 12h11" />
          <path d="M9 18h11" />
          <path d="M4 6h.01" />
          <path d="M4 12h.01" />
          <path d="M4 18h.01" />
        </svg>
      )
    case 'topics':
      return (
        <svg {...shared}>
          <path d="M4 6h6v6H4z" />
          <path d="M14 6h6v6h-6z" />
          <path d="M4 16h6v4H4z" />
          <path d="M14 16h6v4h-6z" />
        </svg>
      )
    case 'difficulty':
      return (
        <svg {...shared}>
          <path d="M4 20v-4" />
          <path d="M10 20v-9" />
          <path d="M16 20v-14" />
          <path d="M22 20h-20" />
        </svg>
      )
    case 'roadmap':
      return (
        <svg {...shared}>
          <circle cx="6" cy="18" r="2" />
          <circle cx="18" cy="6" r="2" />
          <path d="M8 18h4a4 4 0 0 0 4-4V8" />
        </svg>
      )
    case 'bookmarks':
      return (
        <svg {...shared}>
          <path d="M6 4h12v16l-6-4-6 4z" />
        </svg>
      )
    case 'submissions':
      return (
        <svg {...shared}>
          <path d="M8 9l-3 3 3 3" />
          <path d="M16 9l3 3-3 3" />
          <path d="M13 5l-2 14" />
        </svg>
      )
    case 'revision':
      return (
        <svg {...shared}>
          <path d="M3 12a9 9 0 1 0 3-6.7L3 8" />
          <path d="M3 3v5h5" />
          <path d="M12 7v5l3 2" />
        </svg>
      )
    case 'analytics':
      return (
        <svg {...shared}>
          <path d="M3 3v18h18" />
          <path d="M7 15l4-4 4 3 5-6" />
        </svg>
      )
  }
}

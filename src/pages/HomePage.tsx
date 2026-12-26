import { Link } from 'react-router-dom'
import { useDocumentTitle } from '../hooks/useDocumentTitle.ts'
import ArenaIcon from '../components/arena/ArenaIcon.tsx'
import LiveSolvers from '../components/LiveSolvers.tsx'
import HeroCodePanel from '../components/HeroCodePanel.tsx'
import SheetLinkList from '../components/SheetLinkList.tsx'

interface FeatureCardItem {
  icon: 'roadmap' | 'problems' | 'daily' | 'placement' | 'bookmark' | 'activity'
  title: string
  description: string
  to: string
  badge?: string
}

const FEATURES: readonly FeatureCardItem[] = [
  {
    icon: 'roadmap',
    title: 'Structured 19-Stage Roadmap',
    description:
      'Follow a step-by-step path from Programming Fundamentals to Graphs and Dynamic Programming.',
    to: '/arena/roadmap',
  },
  {
    icon: 'problems',
    title: '100 Original AGNEX Questions',
    description:
      'Practise validated problems with constraints, examples, hints, editorials, and complexity analysis.',
    to: '/arena/problems',
  },
  {
    icon: 'daily',
    title: 'Code Arena & Multi-Language Editor',
    description:
      'Write solutions in Java, C++, Python, or JavaScript inside a split-pane workspace.',
    to: '/arena/problems/balanced-running-sum',
    badge: 'Judge Coming Soon',
  },
  {
    icon: 'placement',
    title: 'Placement Preparation Mode',
    description:
      'Focus on core DSA patterns and interview-oriented questions without unsupported company claims.',
    to: '/arena/placement',
  },
  {
    icon: 'bookmark',
    title: 'Bookmarks & Revision Queue',
    description:
      'Save tricky problems, log attempts, and keep a dedicated queue for concepts you want to revisit.',
    to: '/arena/problems?mode=revision',
  },
  {
    icon: 'activity',
    title: 'Daily Challenge & Progress',
    description:
      'Tackle a daily problem tailored to your progress and track solved, attempted, and remaining counts.',
    to: '/arena',
  },
] as const

const LEARNING_WORKFLOW = ['Learn', 'Practise', 'Understand', 'Revise', 'Improve'] as const

function HomePage() {
  useDocumentTitle('AGNEX | Master DSA')
  return (
    <>
      {/* Hero Section */}
      <section className="hero-section" id="home">
        <div className="hero-copy">
          <LiveSolvers />
          <p className="hero-tagline">
            <span aria-hidden="true">&gt;</span> Think. Code. Conquer.
          </p>

          <h1>
            Master DSA.
            <br />
            Learn. Practise.
            <br />
            Become Placement Ready.
          </h1>

          <p className="hero-description">
            Learn concepts through a 19-stage roadmap, solve 100+ original AGNEX
            problems, track your progress, and prepare for technical interviews.
          </p>

          <div className="hero-buttons">
            <Link to="/arena" className="primary-button">
              Explore DSA Arena
            </Link>

            <Link to="/sheets" className="secondary-button">
              External Sheets
            </Link>
          </div>
        </div>

        <HeroCodePanel />
      </section>

      {/* Features Section */}
      <section className="features-section" id="features">
        <h2>Everything You Need to Master DSA</h2>

        <p className="section-description">
          Learn concepts, solve coding problems, track your progress, and prepare for technical interviews — all in one place.
        </p>

        <div className="features-grid">
          {FEATURES.map((feature) => (
            <Link to={feature.to} className="feature-card feature-card--link" key={feature.title}>
              <div className="feature-card__top">
                <span className="feature-card__icon">
                  <ArenaIcon name={feature.icon} size={20} />
                </span>
                {feature.badge && <span className="feature-card__badge">{feature.badge}</span>}
              </div>
              <h3>{feature.title}</h3>
              <p>{feature.description}</p>
            </Link>
          ))}
        </div>

        <ol className="workflow-strip" aria-label="AGNEX learning workflow">
          {LEARNING_WORKFLOW.map((step, index) => (
            <li key={step} className="workflow-strip__item">
              {index > 0 && (
                <span className="workflow-strip__arrow" aria-hidden="true">
                  →
                </span>
              )}
              <span className="workflow-strip__pill">{step}</span>
            </li>
          ))}
        </ol>
      </section>

      {/* External DSA Sheets Section */}
      <section className="sheets-section" id="sheets">
        <div className="sheets-section__copy">
          <h2>External DSA Sheets</h2>

          <p>
            Explore popular community sheets—including Striver A2Z, Love Babbar 450,
            NeetCode 150, and Apna College—linked directly to their original websites.
          </p>

          <Link to="/sheets" className="primary-button">
            Explore External Sheets
          </Link>
        </div>

        <SheetLinkList />
      </section>

      {/* Get Started Section */}
      <section className="get-started-section" id="get-started">
        <h2>Ready to Start Your DSA Journey?</h2>

        <p>Learn DSA · Practise DSA · Prepare for Placements.</p>

        <Link to="/arena" className="primary-button">
          Open DSA Arena
        </Link>
      </section>
    </>
  )
}

export default HomePage

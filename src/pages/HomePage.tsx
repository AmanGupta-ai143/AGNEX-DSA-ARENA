import { Link } from 'react-router-dom'
import { useDocumentTitle } from '../hooks/useDocumentTitle.ts'
import FeatureIcon from '../components/FeatureIcon.tsx'
import type { FeatureIconName } from '../components/FeatureIcon.tsx'
import HeroCodePanel from '../components/HeroCodePanel.tsx'
import SheetLinkList from '../components/SheetLinkList.tsx'

interface Feature {
  icon: FeatureIconName
  title: string
  description: string
}

const FEATURES: readonly Feature[] = [
  {
    icon: 'sheets',
    title: 'DSA Sheets',
    description:
      'Find popular DSA sheets and open each one on its original website.',
  },
]

function HomePage() {
  useDocumentTitle('AGNEX | Master DSA')
  return (
    <>
      {/* Hero Section */}
      <section className="hero-section" id="home">
        <div className="hero-copy">
          <p className="hero-tagline">
            <span aria-hidden="true">&gt;</span> Think. Code. Conquer.
          </p>

          <h1>
            Master DSA.
            <br />
            Pick Your Sheet.
            <br />
            Become Placement Ready.
          </h1>

          <p className="hero-description">
            Your starting point for Data Structures and
            Algorithms: choose a trusted practice sheet and
            start solving.
          </p>

          <div className="hero-buttons">
            <Link to="/#get-started" className="primary-button">
              Get Started
            </Link>

            <Link to="/sheets" className="secondary-button">
              Explore Sheets
            </Link>
          </div>
        </div>

        <HeroCodePanel />
      </section>

      {/* Features Section */}
      <section className="features-section" id="features">
        <h2>Everything You Need to Master DSA</h2>

        <p className="section-description">
          Find where to practise next.
        </p>

        <div className="features-container">
          {FEATURES.map((feature) => (
            <div className="feature-card" key={feature.title}>
              <FeatureIcon name={feature.icon} />
              <h3>{feature.title}</h3>
              <p>{feature.description}</p>
            </div>
          ))}
        </div>
      </section>

      {/* DSA Sheets Section */}
      <section className="sheets-section" id="sheets">
        <div className="sheets-section__copy">
          <h2>Start Your DSA Journey</h2>

          <p>
            Explore popular coding practice sheets and build your
            problem-solving skills.
          </p>

          <Link to="/sheets" className="primary-button">
            Explore DSA Sheets
          </Link>
        </div>

        <SheetLinkList />
      </section>

      {/* Get Started Section */}
      <section className="get-started-section" id="get-started">
        <h2>Your Coding Journey Starts Here.</h2>

        <p>Think. Code. Conquer.</p>

        <Link to="/#home" className="primary-button">
          Explore AGNEX
        </Link>
      </section>
    </>
  )
}

export default HomePage

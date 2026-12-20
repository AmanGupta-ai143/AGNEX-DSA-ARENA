import './App.css'

function App() {
  return (
    <>
      {/* Navigation Bar */}
      <header className="navbar">
        <div className="logo">
          AGNEX<span>.</span>
        </div>

        <nav>
          <a href="#home">Home</a>
          <a href="#features">Features</a>
          <a href="#sheets">DSA Sheets</a>
        </nav>

        <a href="#get-started" className="nav-button">
          Get Started
        </a>
      </header>

      {/* Hero Section */}
      <main>
        <section className="hero-section" id="home">

          <p className="hero-tagline">
            THINK. CODE. CONQUER.
          </p>

          <h1>
            Master DSA.
            <br />
            Track Your Progress.
            <br />
            Become Placement Ready.
          </h1>

          <p className="hero-description">
            Your structured destination for learning Data Structures
            and Algorithms, practising coding questions, and tracking
            your coding journey.
          </p>

          <div className="hero-buttons">
            <a href="#get-started" className="primary-button">
              Get Started
            </a>

            <a href="#sheets" className="secondary-button">
              Explore Sheets
            </a>
          </div>

        </section>

        {/* Features Section */}
        <section className="features-section" id="features">

          <h2>Everything You Need to Master DSA</h2>

          <p className="section-description">
            Organise your preparation and make consistent progress.
          </p>

          <div className="features-container">

            <div className="feature-card">
              <h3>DSA Sheets</h3>
              <p>
                Follow structured DSA sheets and practise
                questions topic by topic.
              </p>
            </div>

            <div className="feature-card">
              <h3>Progress Tracking</h3>
              <p>
                Monitor completed questions and track
                your learning progress.
              </p>
            </div>

            <div className="feature-card">
              <h3>Bookmarks & Notes</h3>
              <p>
                Save important questions and maintain
                your personal learning notes.
              </p>
            </div>

          </div>
        </section>

        {/* DSA Sheets Section */}
        <section className="sheets-section" id="sheets">
          <h2>Start Your DSA Journey</h2>

          <p>
            Explore structured coding practice sheets
            and build your problem-solving skills.
          </p>
        </section>

        {/* Get Started Section */}
        <section className="get-started-section" id="get-started">
          <h2>Your Coding Journey Starts Here.</h2>

          <p>
            Think. Code. Conquer.
          </p>

          <a href="#home" className="primary-button">
            Explore AGNEX
          </a>
        </section>
      </main>

      {/* Footer */}
      <footer className="footer">
        <h3>AGNEX.</h3>

        <p>
          Think. Code. Conquer.
        </p>

        <p>
          © 2026 AGNEX. All rights reserved.
        </p>
      </footer>
    </>
  )
}

export default App
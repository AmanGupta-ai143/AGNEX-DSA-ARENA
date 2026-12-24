import { Link } from 'react-router-dom'

function Footer() {
  return (
    <footer className="footer">
      <div className="footer__brand">
        <p className="footer__logo">
          AGNEX<span>.</span>
        </p>
        <p className="footer__motto">Think. Code. Conquer.</p>
      </div>

      <nav className="footer__nav" aria-label="Footer navigation">
        <Link to="/">Home</Link>
        <Link to="/arena">DSA Arena</Link>
        <Link to="/sheets">Explore Sheets</Link>
        <Link to="/#features">Features</Link>
      </nav>

      <p className="footer__copy">© 2026 AGNEX. All rights reserved.</p>
    </footer>
  )
}

export default Footer

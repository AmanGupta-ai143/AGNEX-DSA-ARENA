import { Link, NavLink } from 'react-router-dom'
import { useAuth } from '../auth/useAuth.ts'
import ThemeToggle from './ThemeToggle.tsx'

function Navbar() {
  const { isConfigured, user, isLoading, signOut } = useAuth()

  return (
    <header className="navbar">
      <Link to="/" className="logo" aria-label="AGNEX home">
        AGNEX<span>.</span>
      </Link>

      <nav aria-label="Main navigation">
        <NavLink to="/" end>
          Home
        </NavLink>
        <NavLink to="/arena">DSA Arena</NavLink>
        <NavLink to="/sheets">Explore Sheets</NavLink>
        <Link to="/#features">Features</Link>
        <NavLink to="/dashboard">My Progress</NavLink>
      </nav>

      <div className="navbar__actions">
        <ThemeToggle />

        {!isConfigured && (
          <Link to="/#get-started" className="nav-button">
            Get Started
          </Link>
        )}

        {isConfigured && !isLoading && !user && (
          <>
            <Link to="/login" className="navbar__login">
              Log in
            </Link>
            <Link to="/signup" className="nav-button">
              Sign up
            </Link>
          </>
        )}

        {isConfigured && user && (
          <>
            <NavLink to="/account" className="navbar__user" title={user.email ?? undefined}>
              <span className="navbar__user-email">{user.email}</span>
              <span className="navbar__user-label">Account</span>
            </NavLink>
            <button type="button" className="nav-button nav-button--quiet" onClick={() => void signOut()}>
              Log out
            </button>
          </>
        )}
      </div>
    </header>
  )
}

export default Navbar

import ProgressSync from './ProgressSync.tsx'
import { Outlet } from 'react-router-dom'
import Footer from './Footer.tsx'
import Navbar from './Navbar.tsx'
import ScrollToHash from './ScrollToHash.tsx'

/** Shared frame for every page: skip link, navbar, page content, footer. */
function Layout() {
  return (
    <>
      <ScrollToHash />
      <a href="#main-content" className="skip-link">
        Skip to main content
      </a>
      <Navbar />
      <main id="main-content" tabIndex={-1}>
        <ProgressSync />
        <Outlet />
      </main>
      <Footer />
    </>
  )
}

export default Layout

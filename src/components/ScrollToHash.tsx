import { useEffect, useRef } from 'react'
import { useLocation } from 'react-router-dom'

/**
 * The browser no longer handles scrolling for us once a router controls
 * navigation. After each navigation: scroll to the #section if there is
 * one, otherwise jump back to the top of the new page.
 */
function ScrollToHash() {
  const location = useLocation()
  const previousPath = useRef(location.pathname)

  useEffect(() => {
    // After moving to a different page, put keyboard/screen-reader focus on the
    // new content (not on the first load, and not for same-page #links).
    if (previousPath.current !== location.pathname) {
      previousPath.current = location.pathname
      document.getElementById('main-content')?.focus({ preventScroll: true })
    }

    if (location.hash) {
      let id = location.hash.slice(1)
      try {
        id = decodeURIComponent(id)
      } catch {
        // Malformed escape sequence: fall back to the raw value.
      }
      const target = document.getElementById(id)
      if (target) {
        target.scrollIntoView()
        return
      }
    }
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' })
  }, [location])

  return null
}

export default ScrollToHash

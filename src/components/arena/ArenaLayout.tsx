import { useEffect, useState } from 'react'
import { Outlet } from 'react-router-dom'
import ArenaSidebar from './ArenaSidebar.tsx'
import '../../styles/arena.css'

const COLLAPSE_KEY = 'agnex-arena-sidebar-collapsed'

function readCollapsedPref(): boolean {
  if (typeof window === 'undefined') return false
  try {
    return window.localStorage.getItem(COLLAPSE_KEY) === '1'
  } catch {
    return false
  }
}

/**
 * Clean, spacious shell for all /arena/* pages.
 * - Desktop (>= 1024px): collapsible fixed-width sidebar (232px / 64px).
 * - Tablet & mobile (< 1024px): accessible toggle drawer with Escape support.
 */
function ArenaLayout() {
  const [drawerOpen, setDrawerOpen] = useState(false)
  const [collapsed, setCollapsed] = useState<boolean>(() => readCollapsedPref())

  useEffect(() => {
    if (!drawerOpen) return
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') setDrawerOpen(false)
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [drawerOpen])

  function handleToggleCollapse() {
    setCollapsed((prev) => {
      const next = !prev
      try {
        window.localStorage.setItem(COLLAPSE_KEY, next ? '1' : '0')
      } catch {
        // Ignore storage errors.
      }
      return next
    })
  }

  return (
    <div className={`arena-shell${collapsed ? ' is-sidebar-collapsed' : ''}`}>
      <div className="arena-mobile-bar">
        <button
          type="button"
          className="arena-drawer-toggle"
          aria-expanded={drawerOpen}
          aria-controls="arena-sidebar-nav"
          onClick={() => setDrawerOpen((prev) => !prev)}
        >
          <span aria-hidden="true">{drawerOpen ? '✕' : '☰'}</span>
          <span>{drawerOpen ? 'Close' : 'Arena Menu'}</span>
        </button>
        <span className="arena-mobile-bar__label">DSA Arena</span>
      </div>

      {drawerOpen && (
        <button
          type="button"
          className="arena-backdrop"
          aria-label="Close Arena menu"
          onClick={() => setDrawerOpen(false)}
        />
      )}

      <aside
        id="arena-sidebar-nav"
        className={`arena-sidebar${drawerOpen ? ' arena-sidebar--open' : ''}`}
      >
        <ArenaSidebar
          collapsed={collapsed}
          onToggleCollapse={handleToggleCollapse}
          onNavigate={() => setDrawerOpen(false)}
        />
      </aside>

      <div className="arena-content">
        <Outlet />
      </div>
    </div>
  )
}

export default ArenaLayout

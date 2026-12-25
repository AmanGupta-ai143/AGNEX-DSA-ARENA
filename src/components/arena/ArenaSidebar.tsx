import { useMemo } from 'react'
import { NavLink, useLocation } from 'react-router-dom'
import { useArenaProgress } from '../../arena/progressStore.ts'
import { ARENA_QUESTION_BANK, pickDailyChallenge } from '../../arena/questions.ts'
import ArenaIcon from './ArenaIcon.tsx'

interface ArenaSidebarProps {
  collapsed: boolean
  onToggleCollapse: () => void
  onNavigate?: () => void
}

function ArenaSidebar({ collapsed, onToggleCollapse, onNavigate }: ArenaSidebarProps) {
  const location = useLocation()
  const { statusMap } = useArenaProgress()
  const searchParams = new URLSearchParams(location.search)
  const activeMode = location.pathname === '/arena/problems' ? searchParams.get('mode') : null

  const solvedCount = useMemo(
    () => Object.values(statusMap).filter((s) => s === 'solved').length,
    [statusMap],
  )
  const daily = useMemo(
    () => pickDailyChallenge(ARENA_QUESTION_BANK, solvedCount),
    [solvedCount],
  )

  const isAllProblemsActive =
    location.pathname === '/arena/problems' && activeMode !== 'bookmarks' && activeMode !== 'revision'

  return (
    <div className={`arena-sidebar__inner${collapsed ? ' is-collapsed' : ''}`}>
      <div className="arena-sidebar__top">
        {!collapsed && (
          <div className="arena-sidebar__brand">
            <span className="arena-sidebar__eyebrow">AGNEX</span>
            <p className="arena-sidebar__title">DSA Arena</p>
          </div>
        )}
        <button
          type="button"
          className="arena-collapse-btn"
          aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          onClick={onToggleCollapse}
        >
          <ArenaIcon name={collapsed ? 'expand' : 'collapse'} size={15} />
        </button>
      </div>

      <nav aria-label="Workspace navigation" className="arena-sidebar__section">
        {!collapsed && <p className="arena-sidebar__heading">Workspace</p>}
        <ul className="arena-nav-list">
          <li>
            <NavLink
              to="/arena"
              end
              className="arena-nav-link"
              title="Overview"
              onClick={onNavigate}
            >
              <ArenaIcon name="overview" />
              {!collapsed && <span>Overview</span>}
            </NavLink>
          </li>
          <li>
            <NavLink
              to="/arena/problems"
              className={() => `arena-nav-link${isAllProblemsActive ? ' active' : ''}`}
              title="All Problems"
              onClick={onNavigate}
            >
              <ArenaIcon name="problems" />
              {!collapsed && <span>All Problems</span>}
            </NavLink>
          </li>
          <li>
            <NavLink
              to="/arena/roadmap"
              className="arena-nav-link"
              title="DSA Roadmap"
              onClick={onNavigate}
            >
              <ArenaIcon name="roadmap" />
              {!collapsed && <span>DSA Roadmap</span>}
            </NavLink>
          </li>
          <li>
            <NavLink
              to="/arena/placement"
              className="arena-nav-link"
              title="Placement Preparation"
              onClick={onNavigate}
            >
              <ArenaIcon name="placement" />
              {!collapsed && <span>Placement Prep</span>}
            </NavLink>
          </li>
        </ul>
      </nav>

      <nav aria-label="My Learning navigation" className="arena-sidebar__section">
        {!collapsed && <p className="arena-sidebar__heading">My Learning</p>}
        <ul className="arena-nav-list">
          <li>
            <NavLink
              to="/arena/problems?mode=bookmarks"
              className={() => `arena-nav-link${activeMode === 'bookmarks' ? ' active' : ''}`}
              title="Bookmarked"
              onClick={onNavigate}
            >
              <ArenaIcon name="bookmark" />
              {!collapsed && <span>Bookmarked</span>}
            </NavLink>
          </li>
          <li>
            <NavLink
              to="/arena/problems?mode=revision"
              className={() => `arena-nav-link${activeMode === 'revision' ? ' active' : ''}`}
              title="Revision Queue"
              onClick={onNavigate}
            >
              <ArenaIcon name="revision" />
              {!collapsed && <span>Revision Queue</span>}
            </NavLink>
          </li>
          <li>
            <NavLink
              to="/arena/dashboard"
              className="arena-nav-link"
              title="My Activity"
              onClick={onNavigate}
            >
              <ArenaIcon name="activity" />
              {!collapsed && <span>My Activity</span>}
            </NavLink>
          </li>
        </ul>
      </nav>

      <nav aria-label="Explore navigation" className="arena-sidebar__section">
        {!collapsed && <p className="arena-sidebar__heading">Explore</p>}
        <ul className="arena-nav-list">
          <li>
            <NavLink
              to="/arena/roadmap#levels"
              className="arena-nav-link"
              title="Topics"
              onClick={onNavigate}
            >
              <ArenaIcon name="topics" />
              {!collapsed && <span>Topics</span>}
            </NavLink>
          </li>
          {daily && (
            <li>
              <NavLink
                to={`/arena/problems/${daily.slug}`}
                className="arena-nav-link"
                title={`Daily Challenge: ${daily.title}`}
                onClick={onNavigate}
              >
                <ArenaIcon name="daily" />
                {!collapsed && <span>Daily Challenge</span>}
              </NavLink>
            </li>
          )}
        </ul>
      </nav>
    </div>
  )
}

export default ArenaSidebar

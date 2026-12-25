import { NavLink, Outlet } from 'react-router-dom'
import '../arena.css'
import { ARENA_NAV_ITEMS, ARENA_TOPICS, TOTAL_PLANNED_QUESTIONS } from '../arenaData.ts'
import ArenaDemoNotice from './ArenaDemoNotice.tsx'
import { ArenaNavIcon } from './ArenaIcons.tsx'

/** Shared frame for all 9 AGNEX DSA Arena pages. */
function ArenaLayout() {
  return (
    <div className="arena-shell">
      <header className="arena-header">
        <div>
          <p className="arena-eyebrow">
            <span aria-hidden="true">&gt;</span> AGNEX · Think. Code. Conquer.
          </p>
          <h1>DSA Arena</h1>
          <p className="arena-subtitle">
            Student-focused coding practice environment with structured topics, progressive roadmap,
            and distraction-free navigation.
          </p>
        </div>

        <div className="arena-header__meta">
          <span className="arena-pill arena-pill--preview">UI Shell Preview</span>
          <span className="arena-pill">{ARENA_TOPICS.length} Topic Categories</span>
          <span className="arena-pill">{TOTAL_PLANNED_QUESTIONS} Planned Titles</span>
        </div>
      </header>

      <ArenaDemoNotice tag="Phase 3–4 Preview" title="Judge & account sync not connected yet.">
        6 original public sample problems are available for browsing and opening in the split-pane
        prototype solver. No progress, bookmarks, notes, or submissions are saved, and code
        execution is disabled until Phase 8.
      </ArenaDemoNotice>

      <nav className="arena-subnav" aria-label="DSA Arena navigation">
        {ARENA_NAV_ITEMS.map((item) => (
          <NavLink
            key={item.id}
            to={item.to}
            end={item.end}
            className="arena-subnav__link"
            title={item.label}
          >
            <ArenaNavIcon name={item.id} />
            <span>{item.shortLabel}</span>
          </NavLink>
        ))}
      </nav>

      <div className="arena-content">
        <Outlet />
      </div>
    </div>
  )
}

export default ArenaLayout

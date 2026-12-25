import { ARENA_TOPICS } from '../../arena/topics.ts'
import type {
  ArenaDifficultyFilter,
  ArenaPlacementTag,
  ArenaQuestionFilters,
  ArenaSortBy,
  ArenaStatusFilter,
} from '../../arena/types.ts'

const PLACEMENT_TAGS: readonly ArenaPlacementTag[] = [
  'Beginner Friendly',
  'Important for Placements',
  'Frequently Asked in Interviews',
  'Core DSA Concept',
  'Pattern Recognition',
  'Interview Challenge',
  'Advanced Problem Solving',
]

interface ArenaSearchFiltersProps {
  filters: ArenaQuestionFilters
  onChange: (next: ArenaQuestionFilters) => void
  onReset: () => void
  hasActiveFilters: boolean
}

/** Clean, compact LeetCode-style search + single-row filter bar. */
function ArenaSearchFilters({
  filters,
  onChange,
  onReset,
  hasActiveFilters,
}: ArenaSearchFiltersProps) {
  return (
    <section className="ux-filters" aria-label="Search and filter problems">
      <div className="ux-search-row">
        <label htmlFor="arena-question-search" className="arena-sr-only">
          Search problems by title, ID, topic, or tag
        </label>
        <input
          id="arena-question-search"
          type="search"
          className="ux-input"
          placeholder="Search problems by name, ID (e.g. AGX-ARR-001), or tag..."
          value={filters.query}
          onChange={(event) => onChange({ ...filters, query: event.target.value })}
        />
        {filters.query !== '' && (
          <button
            type="button"
            className="ux-btn-subtle"
            onClick={() => onChange({ ...filters, query: '' })}
          >
            Clear
          </button>
        )}
      </div>

      <div className="ux-filter-row">
        <select
          className="ux-select"
          aria-label="Filter by difficulty"
          value={filters.difficulty}
          onChange={(event) =>
            onChange({ ...filters, difficulty: event.target.value as ArenaDifficultyFilter })
          }
        >
          <option value="all">Difficulty: All</option>
          <option value="easy">Easy</option>
          <option value="medium">Medium</option>
          <option value="hard">Hard</option>
        </select>

        <select
          className="ux-select"
          aria-label="Filter by topic"
          value={filters.topicId}
          onChange={(event) => onChange({ ...filters, topicId: event.target.value })}
        >
          <option value="all">Topic: All</option>
          {ARENA_TOPICS.map((topic) => (
            <option key={topic.id} value={topic.id}>
              {topic.stageNumber}. {topic.name}
            </option>
          ))}
        </select>

        <select
          className="ux-select"
          aria-label="Filter by status"
          value={filters.status}
          onChange={(event) =>
            onChange({ ...filters, status: event.target.value as ArenaStatusFilter })
          }
        >
          <option value="all">Status: All</option>
          <option value="not_started">Not started</option>
          <option value="attempted">Attempted</option>
          <option value="solved">Solved</option>
        </select>

        <select
          className="ux-select"
          aria-label="Filter by category tag"
          value={filters.tag}
          onChange={(event) => onChange({ ...filters, tag: event.target.value })}
        >
          <option value="all">Tag: All</option>
          {PLACEMENT_TAGS.map((tag) => (
            <option key={tag} value={tag}>
              {tag}
            </option>
          ))}
        </select>

        <select
          className="ux-select"
          aria-label="Sort problems"
          value={filters.sortBy}
          onChange={(event) =>
            onChange({ ...filters, sortBy: event.target.value as ArenaSortBy })
          }
        >
          <option value="stage">Sort: Roadmap Order</option>
          <option value="id">Sort: ID</option>
          <option value="title">Sort: Title (A–Z)</option>
          <option value="difficulty">Sort: Difficulty</option>
        </select>

        {hasActiveFilters && (
          <button type="button" className="ux-btn-subtle" onClick={onReset}>
            Reset filters
          </button>
        )}
      </div>
    </section>
  )
}

export default ArenaSearchFilters

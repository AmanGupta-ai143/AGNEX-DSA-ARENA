interface ChipOption<T extends string> {
  id: T
  label: string
}

interface ChipGroupProps<T extends string> {
  label: string
  options: readonly ChipOption<T>[]
  activeId: T
  onChange: (id: T) => void
}

/** A row of toggle buttons where one is active; aria-pressed marks which. */
function ChipGroup<T extends string>({
  label,
  options,
  activeId,
  onChange,
}: ChipGroupProps<T>) {
  return (
    <div className="chip-group" role="group" aria-label={label}>
      {options.map((option) => (
        <button
          key={option.id}
          type="button"
          className="filter-chip"
          aria-pressed={option.id === activeId}
          onClick={() => onChange(option.id)}
        >
          {option.label}
        </button>
      ))}
    </div>
  )
}

export default ChipGroup

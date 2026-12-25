import { useState } from 'react'
import { applyTheme, getSavedTheme, saveTheme, type Theme } from '../utils/theme.ts'

function ThemeToggle() {
  const [theme, setTheme] = useState<Theme>(getSavedTheme)
  const next: Theme = theme === 'dark' ? 'light' : 'dark'

  function handleClick() {
    applyTheme(next)
    saveTheme(next)
    setTheme(next)
  }

  return (
    <button
      type="button"
      className="theme-toggle"
      onClick={handleClick}
      aria-label={`Switch to ${next} theme`}
      title={`Switch to ${next} theme`}
    >
      <span aria-hidden="true">{theme === 'dark' ? '☀️' : '🌙'}</span>
    </button>
  )
}

export default ThemeToggle

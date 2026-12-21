import { Moon, Sun } from 'lucide-react'
import { useTheme } from '../lib/theme'

export function ThemeToggle() {
  const { theme, toggle } = useTheme()
  const dark = theme === 'dark'
  return (
    <button className="theme-toggle" onClick={toggle} aria-label={`Switch to ${dark ? 'light' : 'dark'} mode`} aria-pressed={!dark} title="Toggle dark / light theme">
      <span className="knob">{dark ? <Moon /> : <Sun />}</span>
      <span className="label">{dark ? 'Dark' : 'Light'}</span>
    </button>
  )
}

import { useEffect, useState } from 'react'

export type Theme = 'light' | 'dark'

// index.html reads this key too, to set the theme before first paint.
const STORAGE_KEY = 'practice:theme'
const BAR_COLOR: Record<Theme, string> = { light: '#ffffff', dark: '#121018' }

/** The theme lives on <html>; this is for the one button that shows and changes it. */
export function useTheme(): [Theme, () => void] {
  const [theme, setTheme] = useState<Theme>(() => (document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light'))

  useEffect(() => {
    document.documentElement.dataset.theme = theme
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', BAR_COLOR[theme])
  }, [theme])

  function toggle() {
    const next = theme === 'dark' ? 'light' : 'dark'
    setTheme(next)
    try {
      localStorage.setItem(STORAGE_KEY, next)
    } catch {
      // Storage blocked: the choice lasts until the page closes.
    }
  }

  return [theme, toggle]
}

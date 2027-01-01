import { useEffect, useState } from 'react'

export type Theme = 'light' | 'dark'

// index.html reads this key too, to set the theme before first paint.
const STORAGE_KEY = 'practice:theme'

/** The theme lives on <html>; this is for the one button that shows and changes it. */
export function useTheme(): [Theme, () => void] {
  const [theme, setTheme] = useState<Theme>(() => (document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light'))

  useEffect(() => {
    document.documentElement.dataset.theme = theme
    // Color the area around mobile browser bars like the top of the page.
    const top = document.querySelector('[data-page-top]') ?? document.body
    document
      .querySelector('meta[name="theme-color"]')
      ?.setAttribute('content', getComputedStyle(top).backgroundColor)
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

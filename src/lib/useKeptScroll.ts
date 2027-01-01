import { useLayoutEffect } from 'react'

const positions = new Map<string, number>()

/** Opens a page at the top the first time and, after that, where the reader left it. */
export function useKeptScroll(key: string): void {
  useLayoutEffect(() => {
    window.scrollTo({ top: positions.get(key) ?? 0, behavior: 'instant' })
    const remember = () => positions.set(key, window.scrollY)
    window.addEventListener('scroll', remember, { passive: true })
    return () => window.removeEventListener('scroll', remember)
  }, [key])
}

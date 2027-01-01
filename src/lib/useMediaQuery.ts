import { useSyncExternalStore } from 'react'

/** Phones, upright or sideways. The same condition appears in the CSS modules,
    where media queries cannot use variables. */
export const PHONE = '(max-width: 760px), (max-height: 500px)'

export function useMediaQuery(query: string): boolean {
  return useSyncExternalStore(
    (onChange) => {
      const list = window.matchMedia(query)
      list.addEventListener('change', onChange)
      return () => list.removeEventListener('change', onChange)
    },
    () => window.matchMedia(query).matches,
  )
}

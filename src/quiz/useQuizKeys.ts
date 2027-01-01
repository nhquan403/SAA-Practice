import { useEffect, useEffectEvent } from 'react'

interface Keys {
  /** A or 1 is option 0, B or 2 option 1, and so on, as shown. */
  onOption: (position: number) => void
  onEnter: () => void
  onStep: (direction: 1 | -1) => void
}

/** Keyboard control of the one-question view: A–H or 1–8, Enter, ← and →. */
export function useQuizKeys(enabled: boolean, keys: Keys): void {
  const onKeyDown = useEffectEvent((event: KeyboardEvent) => {
    if (event.ctrlKey || event.metaKey || event.altKey) return
    if (document.querySelector('dialog[open], :popover-open')) return
    const target = event.target instanceof Element ? event.target : document.body
    // On other controls these keys already mean something.
    if (target.closest('button, a, select, textarea, input[type="search"]')) return

    if (event.key === 'Enter') {
      event.preventDefault()
      keys.onEnter()
    } else if (event.key === 'ArrowRight' || event.key === 'ArrowLeft') {
      event.preventDefault()
      keys.onStep(event.key === 'ArrowRight' ? 1 : -1)
    } else if (/^[1-8]$/.test(event.key)) {
      keys.onOption(Number(event.key) - 1)
    } else if (/^[a-h]$/i.test(event.key)) {
      keys.onOption(event.key.toLowerCase().charCodeAt(0) - 97)
    }
  })

  useEffect(() => {
    if (!enabled) return
    const listener = (event: KeyboardEvent) => onKeyDown(event)
    document.addEventListener('keydown', listener)
    return () => document.removeEventListener('keydown', listener)
  }, [enabled])
}

import { useState } from 'react'
import { readStored, writeStored } from '../lib/storage.ts'

/** One question at a time, or all of them on one page. */
export type View = 'focus' | 'list'

const STORAGE_KEY = 'practice-quiz-view'

export function useView(): [View, (view: View) => void] {
  const [view, setView] = useState<View>(() => (readStored(STORAGE_KEY) === 'list' ? 'list' : 'focus'))
  return [
    view,
    (next) => {
      setView(next)
      writeStored(STORAGE_KEY, next)
    },
  ]
}

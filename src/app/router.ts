import { type CSSProperties, useMemo, useSyncExternalStore } from 'react'
import { flushSync } from 'react-dom'
import { findExam, findQuiz, type Exam } from '../content/catalog.ts'
import type { QuizMeta } from '../content/schema.ts'

// Addresses live in the URL hash, which needs no server support on GitHub Pages:
//   #/                     home
//   #/saa/quiz-1           a quiz
//   #/saa/quiz-1/q12       the same, opened at question Q12
//   #/saa/reference        an exam's reference

export type Route =
  | { page: 'home' }
  | { page: 'quiz'; exam: Exam; quiz: QuizMeta; question: number | undefined }
  | { page: 'reference'; exam: Exam }

export const homeHref = '#/'
export const referenceHref = (examId: string) => `#/${examId}/reference`
export const quizHref = (examId: string, quizId: string, question?: number) =>
  `#/${examId}/${quizId}${question === undefined ? '' : `/q${question}`}`

export function parseRoute(hash: string): Route {
  const [examId = '', pageId = '', questionId] = hash.replace(/^#\/?/, '').split('/')
  const exam = findExam(examId)
  if (!exam) return { page: 'home' }
  if (pageId === 'reference' && exam.hasReference) return { page: 'reference', exam }
  const quiz = findQuiz(exam, pageId)
  if (!quiz) return { page: 'home' }
  const question = Number(questionId?.match(/^q(\d+)$/)?.[1])
  return { page: 'quiz', exam, quiz, question: question || undefined }
}

/** Names an element so that it turns into the one with the same name on the next page. */
export function examTransition(examId: string): CSSProperties {
  return { viewTransitionName: `exam-${examId}`, viewTransitionClass: 'exam' }
}

function subscribe(onChange: () => void) {
  let wasHome = parseRoute(window.location.hash).page === 'home'

  function onHashChange() {
    const isHome = parseRoute(window.location.hash).page === 'home'
    const animate =
      isHome !== wasHome &&
      'startViewTransition' in document &&
      !window.matchMedia('(prefers-reduced-motion: reduce)').matches
    wasHome = isHome
    if (!animate) return onChange()
    // Going somewhere else before it ends skips the animation, which is fine.
    document.startViewTransition(() => flushSync(onChange)).ready.catch(() => undefined)
  }

  window.addEventListener('hashchange', onHashChange)
  return () => window.removeEventListener('hashchange', onHashChange)
}

export function useRoute(): Route {
  const hash = useSyncExternalStore(subscribe, () => window.location.hash)
  return useMemo(() => parseRoute(hash), [hash])
}

export function navigate(href: string): void {
  window.location.hash = href
}

/** Changes the address without adding a step to the back button. */
export function replaceAddress(href: string): void {
  history.replaceState(history.state, '', href)
  window.dispatchEvent(new HashChangeEvent('hashchange'))
}

import { useMemo, useSyncExternalStore } from 'react'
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

function subscribe(onChange: () => void) {
  window.addEventListener('hashchange', onChange)
  return () => window.removeEventListener('hashchange', onChange)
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

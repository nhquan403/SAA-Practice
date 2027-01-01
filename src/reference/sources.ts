import { quizHref } from '../app/router.ts'
import type { Exam } from '../content/catalog.ts'

export interface SourceRef {
  label: string
  /** Missing when the source is not a question, like "3·bảng". */
  href: string | undefined
}

/** Splits a source such as "5·Q13,Q27" (quiz 5, questions 13 and 27) into one
    reference per question. */
export function parseSource(exam: Exam, source: string): SourceRef[] {
  const match = source.match(/^(\d+)·(Q\d+(?:,Q\d+)*)/)
  const quiz = exam.quizzes[Number(match?.[1]) - 1]
  if (!match?.[1] || !match[2] || !quiz) return [{ label: source, href: undefined }]
  return match[2].split(',').map((question) => ({
    label: `${match[1]}·${question}`,
    href: quizHref(exam.id, quiz.id, Number(question.slice(1))),
  }))
}

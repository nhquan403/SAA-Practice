import type { Question } from '../../content/schema.ts'

/** Right only when every correct option is picked and nothing else. */
export function isCorrect(question: Question, pick: readonly number[]): boolean {
  return pick.length === question.correct.length && question.correct.every((i) => pick.includes(i))
}

export function scorePercent(correctCount: number, total: number): number {
  return total === 0 ? 0 : Math.round((1000 * correctCount) / total) / 10
}

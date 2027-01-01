import type { Session } from './session.ts'

// Before the app was one React program, each quiz was its own page and saved its
// state in this shape. It is read once per quiz, so nobody loses a started quiz;
// from then on the new format is used.

export const legacyKey = (examId: string, quizId: string) => `${examId}-${quizId}-state`
export const legacyCurrentKey = (examId: string, quizId: string) => `${legacyKey(examId, quizId)}-at`

export interface LegacyState {
  order: string[]
  /** Original option indexes in display order, per question id. */
  answers: Record<string, number[]>
  /** Display positions picked, as strings, per question id. */
  selected: Record<string, string[]>
  graded: string[]
  exam: boolean
  examSubmitted: boolean
}

export function parseLegacyState(value: unknown): LegacyState | undefined {
  if (typeof value !== 'object' || value === null) return undefined
  const state = value as Partial<LegacyState>
  if (!Array.isArray(state.order) || !state.answers || !state.selected) return undefined
  return {
    order: state.order,
    answers: state.answers,
    selected: state.selected,
    graded: state.graded ?? [],
    exam: state.exam ?? false,
    examSubmitted: state.examSubmitted ?? false,
  }
}

export function upgradeLegacyState(state: LegacyState, current: unknown): Session {
  const picks = Object.fromEntries(
    Object.entries(state.selected).map(([id, positions]) => [
      id,
      positions.flatMap((position) => state.answers[id]?.[Number(position)] ?? []),
    ]),
  )
  const submitted = state.exam && state.examSubmitted
  const gradedIds = submitted ? state.order : state.graded
  const currentId = typeof current === 'object' && current !== null && 'id' in current ? String(current.id) : ''
  return {
    version: 1,
    questionOrder: state.order,
    optionOrder: state.answers,
    picks,
    graded: Object.fromEntries(gradedIds.map((id) => [id, picks[id] ?? []])),
    mode: state.exam ? 'exam' : 'practice',
    submitted,
    currentId: state.order.includes(currentId) ? currentId : (state.order[0] ?? ''),
  }
}

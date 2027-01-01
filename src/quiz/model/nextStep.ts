import { isAnswered, isSettled, type Session } from './session.ts'

/** What the main button does now. */
export type NextStep =
  | { type: 'check'; enabled: boolean }
  | { type: 'next'; id: string }
  | { type: 'firstBlank'; id: string }
  | { type: 'submit' }
  | { type: 'results' }
  | { type: 'home' }

export function nextStep(session: Session): NextStep {
  const { currentId, questionOrder } = session
  const following = questionOrder[questionOrder.indexOf(currentId) + 1]

  if (session.mode === 'exam' && !session.submitted) {
    const blank = questionOrder.find((id) => !isAnswered(session, id))
    if (blank === undefined) return { type: 'submit' }
    return following === undefined ? { type: 'firstBlank', id: blank } : { type: 'next', id: following }
  }
  if (session.submitted) return following === undefined ? { type: 'results' } : { type: 'next', id: following }
  if (!isSettled(session, currentId)) {
    return { type: 'check', enabled: isAnswered(session, currentId) }
  }
  if (following !== undefined) return { type: 'next', id: following }
  const unchecked = questionOrder.find((id) => !session.graded[id])
  return unchecked === undefined ? { type: 'home' } : { type: 'firstBlank', id: unchecked }
}

import { isAnswered, isSettled, type Session } from './session.ts'

/** What the main button does now. */
export type NextStep =
  | { type: 'check'; enabled: boolean }
  | { type: 'next'; id: string }
  | { type: 'firstBlank'; id: string }
  | { type: 'submit' }
  | { type: 'study' }

export function nextStep(session: Session): NextStep {
  const { currentId, questionOrder } = session
  const following = questionOrder[questionOrder.indexOf(currentId) + 1]

  if (session.mode === 'exam' && !session.submitted) {
    const blank = questionOrder.find((id) => !isAnswered(session, id))
    if (blank === undefined) return { type: 'submit' }
    return following === undefined ? { type: 'firstBlank', id: blank } : { type: 'next', id: following }
  }
  if (!session.submitted && !isSettled(session, currentId)) {
    return { type: 'check', enabled: isAnswered(session, currentId) }
  }
  return following === undefined ? { type: 'study' } : { type: 'next', id: following }
}

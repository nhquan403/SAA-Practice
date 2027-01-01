import type { Question, Quiz } from '../../content/schema.ts'
import { isCorrect } from './grading.ts'

export type Mode = 'practice' | 'exam'
export type Result = 'correct' | 'wrong'

/** One sitting of one quiz: everything needed to rebuild the screen after a reload.
    Options are always stored by their index in the content file, not by where the
    shuffle put them. */
export interface Session {
  version: 1
  /** Question ids in the order shown. */
  questionOrder: string[]
  /** Option indexes in the order shown, per question id. */
  optionOrder: Record<string, number[]>
  picks: Record<string, number[]>
  /** The pick each question was last graded with. In practice the reader may
      change the pick afterwards and check again; until then the old grade counts. */
  graded: Record<string, number[]>
  mode: Mode
  /** Exam mode only: handed in, so graded and locked. */
  submitted: boolean
  currentId: string
}

export type SessionAction =
  | { type: 'pick'; question: Question; option: number }
  | { type: 'check'; id: string }
  | { type: 'submit' }
  | { type: 'goTo'; id: string }
  | { type: 'setMode'; mode: Mode }
  | { type: 'restart'; quiz: Quiz }

function shuffled<T>(items: readonly T[]): T[] {
  const result = [...items]
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[result[i], result[j]] = [result[j] as T, result[i] as T]
  }
  return result
}

export function createSession(quiz: Quiz): Session {
  const questionOrder = shuffled(quiz.questions.map((q) => q.id))
  return {
    version: 1,
    questionOrder,
    optionOrder: Object.fromEntries(quiz.questions.map((q) => [q.id, shuffled(q.options.map((_, i) => i))])),
    picks: {},
    graded: {},
    mode: 'practice',
    submitted: false,
    currentId: questionOrder[0] ?? '',
  }
}

/** Whether a saved session still matches the quiz. Once questions or options have
    been added or removed it does not, and the reader starts afresh. */
export function fitsQuiz(session: Session, quiz: Quiz): boolean {
  return (
    session.questionOrder.length === quiz.questions.length &&
    quiz.questions.every(
      (q) =>
        session.questionOrder.includes(q.id) &&
        session.optionOrder[q.id]?.length === q.options.length &&
        q.options.every((_, i) => session.optionOrder[q.id]?.includes(i)),
    ) &&
    session.questionOrder.includes(session.currentId)
  )
}

export function pickOf(session: Session, id: string): number[] {
  return session.picks[id] ?? []
}

export function isAnswered(session: Session, id: string): boolean {
  return pickOf(session, id).length > 0
}

export function resultOf(session: Session, question: Question): Result | undefined {
  const graded = session.graded[question.id]
  return graded && (isCorrect(question, graded) ? 'correct' : 'wrong')
}

/** Graded, and the pick on screen is still the one that was graded. */
export function isSettled(session: Session, id: string): boolean {
  const graded = session.graded[id]
  const pick = pickOf(session, id)
  return graded !== undefined && graded.length === pick.length && graded.every((i) => pick.includes(i))
}

/** What the question list and the progress strip show for a question. */
export type QuestionStatus = Result | 'answered' | 'blank'

export function statusOf(session: Session, question: Question): QuestionStatus {
  return resultOf(session, question) ?? (isAnswered(session, question.id) ? 'answered' : 'blank')
}

export interface Tally {
  answered: number
  correct: number
  /** Permanent numbers of the questions graded wrong. */
  wrong: number[]
}

export function tally(session: Session, quiz: Quiz): Tally {
  const total: Tally = { answered: 0, correct: 0, wrong: [] }
  quiz.questions.forEach((question, i) => {
    if (isAnswered(session, question.id)) total.answered++
    const result = resultOf(session, question)
    if (result === 'correct') total.correct++
    if (result === 'wrong') total.wrong.push(i + 1)
  })
  return total
}

export function sessionReducer(session: Session, action: SessionAction): Session {
  switch (action.type) {
    case 'pick': {
      if (session.submitted) return session
      // Answering a question makes it the current one, so that in the full list
      // the main button acts on the question just answered.
      const { question, option } = action
      const pick = pickOf(session, question.id)
      const single = question.correct.length === 1
      const next = single ? [option] : pick.includes(option) ? pick.filter((i) => i !== option) : [...pick, option]
      return { ...session, picks: { ...session.picks, [question.id]: next }, currentId: question.id }
    }
    case 'check': {
      if (session.mode === 'exam' || !isAnswered(session, action.id)) return session
      return { ...session, graded: { ...session.graded, [action.id]: pickOf(session, action.id) } }
    }
    case 'submit': {
      if (session.mode !== 'exam' || session.submitted) return session
      const graded = Object.fromEntries(session.questionOrder.map((id) => [id, pickOf(session, id)]))
      return { ...session, graded, submitted: true }
    }
    case 'goTo':
      return session.questionOrder.includes(action.id) ? { ...session, currentId: action.id } : session
    case 'setMode':
      if (action.mode === session.mode) return session
      return {
        ...session,
        mode: action.mode,
        picks: {},
        graded: {},
        submitted: false,
        currentId: session.questionOrder[0] ?? '',
      }
    case 'restart':
      return { ...createSession(action.quiz), mode: session.mode }
  }
}

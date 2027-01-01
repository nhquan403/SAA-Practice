import { useEffect, useReducer, useState } from 'react'
import type { Exam } from '../content/catalog.ts'
import { quizKey } from '../content/catalog.ts'
import type { Question, Quiz, QuizMeta } from '../content/schema.ts'
import { addAttempt } from './model/attempts.ts'
import { type Mode, pickOf, type Session, sessionReducer, tally } from './model/session.ts'
import { isCorrect } from './model/grading.ts'
import { openSession, saveSession } from './model/sessionStore.ts'

/** Whether the last submitted exam made it into the history. */
export type HistorySave = 'none' | 'saved' | 'failed'

export interface QuizSession {
  session: Session
  /** Correct answers in a row, in practice. */
  streak: number
  historySave: HistorySave
  pick: (question: Question, option: number) => void
  check: (question: Question) => void
  goTo: (id: string) => void
  submit: () => void
  /** Both of these clear the answers, so they ask first when there are any. */
  setMode: (mode: Mode) => void
  restart: () => void
}

/** One quiz being taken: its state, the actions on it, and saving after every change. */
export function useQuizSession(exam: Exam, meta: QuizMeta, quiz: Quiz): QuizSession {
  const [session, dispatch] = useReducer(sessionReducer, null, () => openSession(exam.id, meta.id, quiz))
  const [streak, setStreak] = useState(0)
  const [historySave, setHistorySave] = useState<HistorySave>('none')

  useEffect(() => saveSession(exam.id, meta.id, session), [exam.id, meta.id, session])

  const hasAnswers = Object.values(session.picks).some((pick) => pick.length > 0)
  const mayClear = (question: string) => !hasAnswers || window.confirm(question)

  function startOver() {
    setStreak(0)
    setHistorySave('none')
  }

  return {
    session,
    streak,
    historySave,
    pick: (question, option) => dispatch({ type: 'pick', question, option }),
    check: (question) => {
      setStreak(isCorrect(question, pickOf(session, question.id)) ? streak + 1 : 0)
      dispatch({ type: 'check', id: question.id })
    },
    goTo: (id) => dispatch({ type: 'goTo', id }),
    submit: () => {
      const { correct, wrong } = tally(sessionReducer(session, { type: 'submit' }), quiz)
      dispatch({ type: 'submit' })
      addAttempt({
        quizId: quizKey(exam.id, meta.id),
        timestamp: Date.now(),
        correctCount: correct,
        wrongCount: wrong.length,
        totalQuestions: quiz.questions.length,
        wrongRefNums: wrong,
      }).then(
        () => setHistorySave('saved'),
        () => setHistorySave('failed'),
      )
    },
    setMode: (mode) => {
      if (mode === session.mode || !mayClear('Chuyển chế độ sẽ làm mới bài làm hiện tại. Tiếp tục?')) return
      startOver()
      dispatch({ type: 'setMode', mode })
    },
    restart: () => {
      if (!mayClear('Xoá bài đang làm và xáo đề mới?')) return
      startOver()
      dispatch({ type: 'restart', quiz })
    },
  }
}

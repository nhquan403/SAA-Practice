import type { Question } from '../../content/schema.ts'
import { PHONE, useMediaQuery } from '../../lib/useMediaQuery.ts'
import { Icon } from '../../ui/Icon.tsx'
import { nextStep, type NextStep } from '../model/nextStep.ts'
import { isAnswered, isSettled, resultOf, type Session } from '../model/session.ts'
import styles from './Dock.module.css'
import { QUESTION_LIST_ID } from './questionListId.ts'

interface Props {
  session: Session
  question: Question
  answered: number
  streak: number
  /** Whether the keyboard shortcuts work now, and so are worth mentioning. */
  showKeys: boolean
  onStep: (direction: 1 | -1) => void
  onExplain: () => void
  onNext: () => void
}

function stepLabel(step: NextStep, needed: number): string {
  switch (step.type) {
    case 'check':
      return !step.enabled && needed > 1 ? `Chọn ${needed}` : 'Kiểm tra'
    case 'next':
      return 'Câu tiếp'
    case 'firstBlank':
      return 'Tới câu chưa làm'
    case 'submit':
      return 'Nộp bài thi'
    case 'results':
      return 'Xem kết quả'
    case 'home':
      return 'Chọn đề khác'
  }
}

/** The bar at the bottom: previous and next, the result, and one main button
    whose label always says what it will do. */
export function Dock({ session, question, answered, streak, showKeys, onStep, onExplain, onNext }: Props) {
  const phone = useMediaQuery(PHONE)
  const step = nextStep(session)
  const total = session.questionOrder.length
  const position = session.questionOrder.indexOf(question.id) + 1
  const result = isSettled(session, question.id) ? resultOf(session, question) : undefined

  let status = isAnswered(session, question.id) ? 'Đã chọn' : 'Chọn đáp án'
  let detail = ''
  if (result === 'correct') {
    status = 'Chính xác!'
    if (streak > 1) detail = `${streak} câu đúng liên tiếp`
  } else if (result === 'wrong') {
    status = 'Chưa đúng'
  } else if (session.mode === 'exam') {
    detail = `${answered}/${total} câu đã làm`
  } else if (showKeys) {
    detail = 'Phím A, B, C… rồi Enter'
  }

  return (
    <div className={styles.dock} data-result={result}>
      <button
        type="button"
        className={styles.step}
        aria-label="Câu trước"
        title="Câu trước (phím ←)"
        disabled={position === 1}
        onClick={() => onStep(-1)}
      >
        <Icon name="left" />
      </button>
      {phone && (
        <button
          type="button"
          className={styles.place}
          popoverTarget={QUESTION_LIST_ID}
          aria-label={`Câu ${position} trên ${total}, mở danh sách câu`}
        >
          {position}/{total}
        </button>
      )}
      <button
        type="button"
        className={styles.step}
        aria-label="Câu sau"
        title="Câu sau (phím →)"
        disabled={position === total}
        onClick={() => onStep(1)}
      >
        <Icon name="right" />
      </button>
      <p className={styles.status} role="status">
        <strong>{status}</strong>
        {detail && <span>{detail}</span>}
      </p>
      {result && question.explanation && (
        <button type="button" className={styles.explain} onClick={onExplain}>
          Giải thích
        </button>
      )}
      <button type="button" className={styles.primary} disabled={step.type === 'check' && !step.enabled} onClick={onNext}>
        {stepLabel(step, question.correct.length)}
      </button>
    </div>
  )
}

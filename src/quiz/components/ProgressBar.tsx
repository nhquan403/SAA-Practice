import type { Question } from '../../content/schema.ts'
import { Icon } from '../../ui/Icon.tsx'
import { scorePercent } from '../model/grading.ts'
import { type Session, statusOf, type Tally } from '../model/session.ts'
import styles from './ProgressBar.module.css'
import { QUESTION_LIST_ID } from './questionListId.ts'

interface Props {
  session: Session
  questions: { question: Question }[]
  counts: Tally
  passPercent: number
}

/** One segment per question, the score so far and the way to the question list.
    Phones only have room for the segments; the list shows the score there. */
export function ProgressBar({ session, questions, counts, passPercent }: Props) {
  const total = questions.length
  const scoreHidden = session.mode === 'exam' && !session.submitted
  return (
    <div className={styles.bar}>
      <div className={styles.segments} aria-hidden="true">
        {questions.map(({ question }) => (
          <i
            key={question.id}
            data-status={statusOf(session, question)}
            data-current={question.id === session.currentId || undefined}
          />
        ))}
      </div>
      <p className={styles.score}>
        {scoreHidden ? (
          <strong>
            {counts.answered}/{total} câu đã chọn
          </strong>
        ) : (
          <>
            <strong>Điểm {scorePercent(counts.correct, total)}%</strong>
            <small> / cần {passPercent}%</small>
            <span title="Số câu đúng">
              <Icon name="check" size={16} /> {counts.correct}
            </span>
            <span title="Số câu sai">
              <Icon name="x" size={16} /> {counts.wrong.length}
            </span>
          </>
        )}
      </p>
      <button type="button" popoverTarget={QUESTION_LIST_ID}>
        <Icon name="grid" size={18} />
        Câu hỏi
      </button>
    </div>
  )
}

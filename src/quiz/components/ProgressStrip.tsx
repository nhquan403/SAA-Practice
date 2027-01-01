import type { Question } from '../../content/schema.ts'
import { type Session, statusOf } from '../model/session.ts'
import styles from './ProgressStrip.module.css'

/** One segment per question. Decorative: the question list says the same in text. */
export function ProgressStrip({ session, questions }: { session: Session; questions: { question: Question }[] }) {
  return (
    <div className={styles.strip} aria-hidden="true">
      {questions.map(({ question }) => (
        <i
          key={question.id}
          data-status={statusOf(session, question)}
          data-current={question.id === session.currentId || undefined}
        />
      ))}
    </div>
  )
}

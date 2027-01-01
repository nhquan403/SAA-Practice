import type { Question } from '../../content/schema.ts'
import { Html } from '../../ui/Html.tsx'
import { Icon } from '../../ui/Icon.tsx'
import { isSettled, pickOf, type Session } from '../model/session.ts'
import styles from './QuestionCard.module.css'

interface Props {
  id: string
  session: Session
  question: Question
  /** Permanent number (Q12), the one the notes and history refer to. */
  number: number
  /** Place in this sitting, shown when several questions are on the page. */
  position: number | undefined
  onPick: (question: Question, option: number) => void
  onExplain: (question: Question) => void
}

const letter = (position: number) => String.fromCharCode(65 + position)

export function QuestionCard({ id, session, question, number, position, onPick, onExplain }: Props) {
  const pick = pickOf(session, question.id)
  const settled = isSettled(session, question.id)
  const multiple = question.correct.length > 1
  const mayExplain = question.explanation && (session.mode === 'practice' || session.submitted)
  // With one question on the page, the dock offers the explanation once it is graded.
  const showExplain = mayExplain && !(settled && position === undefined)

  return (
    <article id={id} className={styles.card} aria-label={`Câu Q${number}`}>
      <p className={styles.meta}>
        {position !== undefined && <strong>Câu {position}</strong>}
        <span>Q{number}</span>
        {question.topic && <span className={styles.topic}>{question.topic}</span>}
        {multiple && <span className={styles.hint}>Chọn {question.correct.length} đáp án</span>}
      </p>
      <Html className={styles.text} html={question.text} />

      <div className={styles.options} role={multiple ? 'group' : 'radiogroup'} aria-label="Các đáp án">
        {session.optionOrder[question.id]?.map((option, i) => {
          const picked = pick.includes(option)
          const correct = question.correct.includes(option)
          const mark = !settled ? undefined : correct ? 'correct' : picked ? 'wrong' : undefined
          return (
            <label key={option} className={styles.option} data-mark={mark}>
              <input
                type={multiple ? 'checkbox' : 'radio'}
                name={question.id}
                checked={picked}
                disabled={session.submitted}
                onChange={() => onPick(question, option)}
              />
              <span className={styles.letter}>
                {letter(i)}
                {mark && (
                  <i>
                    <Icon name={mark === 'correct' ? 'check' : 'x'} size={11} />
                  </i>
                )}
              </span>
              <span>
                {mark && <span className="sr-only">{mark === 'correct' ? 'Đáp án đúng: ' : 'Chọn sai: '}</span>}
                <Html as="span" html={question.options[option] ?? ''} />
              </span>
            </label>
          )
        })}
      </div>

      {showExplain && (
        <button type="button" className={styles.explain} onClick={() => onExplain(question)}>
          <Icon name="bulb" size={18} />
          Xem giải thích
        </button>
      )}
    </article>
  )
}

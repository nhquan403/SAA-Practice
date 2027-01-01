import { type ReactNode, useRef } from 'react'
import type { Question } from '../../content/schema.ts'
import { Icon } from '../../ui/Icon.tsx'
import { scorePercent } from '../model/grading.ts'
import { type QuestionStatus, type Session, statusOf, type Tally } from '../model/session.ts'
import type { View } from '../useView.ts'
import styles from './QuestionList.module.css'
import { QUESTION_LIST_ID } from './questionListId.ts'

const STATUS_LABEL: Record<QuestionStatus, string> = {
  correct: 'đúng',
  wrong: 'sai',
  answered: 'đã chọn',
  blank: 'chưa làm',
}

interface Props {
  session: Session
  questions: { question: Question }[]
  counts: Tally
  passPercent: number
  view: View
  onOpen: (id: string) => void
  onViewChange: (view: View) => void
  /** The mode switch, which phones only have room for here. */
  children: ReactNode
}

export function QuestionListButton() {
  return (
    <button type="button" className={styles.open} popoverTarget={QUESTION_LIST_ID}>
      <Icon name="grid" size={18} />
      Câu hỏi
    </button>
  )
}

export function QuestionList({ session, questions, counts, passPercent, view, onOpen, onViewChange, children }: Props) {
  const ref = useRef<HTMLElement>(null)
  const close = () => ref.current?.hidePopover()
  const total = questions.length
  const scoreHidden = session.mode === 'exam' && !session.submitted

  return (
    <nav ref={ref} id={QUESTION_LIST_ID} popover="auto" className={styles.list} aria-label="Danh sách câu hỏi">
      <header>
        <h2>Danh sách câu</h2>
        <span>
          Đã làm {counts.answered}/{total}
        </span>
      </header>
      <p>
        {scoreHidden
          ? 'Điểm hiện sau khi nộp bài'
          : `Điểm ${scorePercent(counts.correct, total)}%, đúng ${counts.correct}, sai ${counts.wrong.length} (cần ${passPercent}%)`}
      </p>
      <div className={styles.controls} onClick={close}>
        {children}
      </div>
      <ol>
        {questions.map(({ question }, i) => {
          const status = statusOf(session, question)
          return (
            <li key={question.id}>
              <button
                type="button"
                data-status={status}
                aria-label={`Câu ${i + 1}, ${STATUS_LABEL[status]}`}
                aria-current={question.id === session.currentId || undefined}
                onClick={() => {
                  close()
                  onOpen(question.id)
                }}
              >
                {i + 1}
              </button>
            </li>
          )
        })}
      </ol>
      <button
        type="button"
        className={styles.view}
        onClick={() => {
          close()
          onViewChange(view === 'focus' ? 'list' : 'focus')
        }}
      >
        {view === 'focus' ? 'Xem tất cả câu trên một trang' : 'Làm từng câu một'}
      </button>
    </nav>
  )
}

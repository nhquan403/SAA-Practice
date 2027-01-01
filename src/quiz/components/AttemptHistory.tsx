import { useEffect, useState } from 'react'
import { type Attempt, listAttempts } from '../model/attempts.ts'
import { scorePercent } from '../model/grading.ts'
import styles from './AttemptHistory.module.css'
import { QuestionRefs } from './QuestionRefs.tsx'

const DATE = new Intl.DateTimeFormat('vi-VN', { dateStyle: 'short', timeStyle: 'short' })

interface Props {
  quizId: string
  onOpenQuestion: (number: number) => void
}

export function AttemptHistory({ quizId, onOpenQuestion }: Props) {
  const [attempts, setAttempts] = useState<Attempt[] | 'loading' | 'failed'>('loading')

  useEffect(() => {
    let active = true
    listAttempts(quizId).then(
      (list) => active && setAttempts(list),
      () => active && setAttempts('failed'),
    )
    return () => {
      active = false
    }
  }, [quizId])

  if (attempts === 'loading') return null
  if (attempts === 'failed') return <p>Không đọc được lịch sử thi (lỗi trình duyệt).</p>
  if (attempts.length === 0) return <p>Chưa có lần thi nào. Chuyển sang Thi thử và nộp bài để lưu kết quả.</p>
  return (
    <ul className={styles.list}>
      {attempts.map((attempt) => (
        <li key={attempt.timestamp}>
          <details>
            <summary>
              <strong>{scorePercent(attempt.correctCount, attempt.totalQuestions)}%</strong>
              <span>
                Đúng {attempt.correctCount}/{attempt.totalQuestions}
              </span>
              <time dateTime={new Date(attempt.timestamp).toISOString()}>{DATE.format(attempt.timestamp)}</time>
            </summary>
            <div>
              {attempt.wrongRefNums.length > 0 ? (
                <QuestionRefs numbers={attempt.wrongRefNums} onOpen={onOpenQuestion} />
              ) : (
                'Không sai câu nào.'
              )}
            </div>
          </details>
        </li>
      ))}
    </ul>
  )
}

import type { Ref } from 'react'
import { scorePercent } from '../model/grading.ts'
import type { Tally } from '../model/session.ts'
import styles from './ExamResults.module.css'
import { QuestionRefs } from './QuestionRefs.tsx'

interface Props {
  ref: Ref<HTMLElement>
  counts: Tally
  total: number
  passPercent: number
  historyFailed: boolean
  onOpenQuestion: (number: number) => void
}

export function ExamResults({ ref, counts, total, passPercent, historyFailed, onOpenQuestion }: Props) {
  const percent = scorePercent(counts.correct, total)
  const passed = percent >= passPercent
  return (
    <section ref={ref} className={styles.results} aria-label="Kết quả thi thử">
      <p className={styles.score}>{percent}%</p>
      <p>
        <strong data-passed={passed}>{passed ? 'Đạt' : 'Chưa đạt'}</strong> (cần {passPercent}%). Đúng {counts.correct},
        sai {counts.wrong.length}.
      </p>
      {counts.wrong.length > 0 && (
        <>
          <h2>Các câu sai</h2>
          <QuestionRefs numbers={counts.wrong} onOpen={onOpenQuestion} />
        </>
      )}
      {historyFailed && <p role="alert">Không lưu được lịch sử lần thi này (lỗi trình duyệt).</p>}
    </section>
  )
}

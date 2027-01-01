import { useState } from 'react'
import { quizHref, referenceHref } from '../app/router.ts'
import { type Exam, exams } from '../content/catalog.ts'
import type { QuizMeta } from '../content/schema.ts'
import { useKeptScroll } from '../lib/useKeptScroll.ts'
import { type Progress, readProgress } from '../quiz/model/sessionStore.ts'
import { Icon } from '../ui/Icon.tsx'
import { ThemeButton } from '../ui/ThemeButton.tsx'
import styles from './HomePage.module.css'

interface QuizRow {
  exam: Exam
  quiz: QuizMeta
  progress: Progress
}

function readRows(): QuizRow[] {
  return exams.flatMap((exam) =>
    exam.quizzes.map((quiz) => ({ exam, quiz, progress: readProgress(exam.id, quiz.id) })),
  )
}

function findLatest(rows: QuizRow[]): QuizRow | undefined {
  return rows
    .filter((row) => row.progress.answered > 0)
    .reduce<QuizRow | undefined>(
      (latest, row) => (latest && latest.progress.updatedAt >= row.progress.updatedAt ? latest : row),
      undefined,
    )
}

export function HomePage() {
  useKeptScroll('home')
  // Progress only changes inside a quiz, so reading it when home opens is enough.
  const [rows] = useState(readRows)
  const latest = findLatest(rows)
  const [examId, setExamId] = useState(latest?.exam.id ?? exams[0]?.id)
  const exam = exams.find((e) => e.id === examId)

  return (
    <main className={styles.page}>
      <title>Ôn thi</title>
      <header className={styles.header}>
        <h1>Chọn đề để ôn</h1>
        <ThemeButton />
      </header>

      {latest && <Resume {...latest} />}

      {exams.length > 1 && (
        <div className={styles.exams} role="group" aria-label="Kỳ thi">
          {exams.map((e) => (
            <button
              key={e.id}
              type="button"
              data-accent={e.color}
              aria-pressed={e.id === examId}
              onClick={() => setExamId(e.id)}
            >
              {e.label}
            </button>
          ))}
        </div>
      )}

      {exam && <ExamPanel exam={exam} rows={rows.filter((row) => row.exam === exam)} />}
    </main>
  )
}

function Resume({ exam, quiz, progress }: QuizRow) {
  const finished = progress.answered === quiz.questionCount
  return (
    <a className={styles.resume} data-accent={exam.color} href={quizHref(exam.id, quiz.id)}>
      <span>
        {finished ? 'Xem lại' : 'Làm tiếp'} {exam.label}, {quiz.title}
        <small>
          Đã làm {progress.answered}/{quiz.questionCount} câu
        </small>
      </span>
      <Icon name="right" />
    </a>
  )
}

function ExamPanel({ exam, rows }: { exam: Exam; rows: QuizRow[] }) {
  const questionCount = rows.reduce((sum, { quiz }) => sum + quiz.questionCount, 0)
  return (
    <section className={styles.exam} data-accent={exam.color}>
      <header>
        <div>
          <h2>{exam.name}</h2>
          <p>
            {rows.length} đề, {questionCount.toLocaleString('vi-VN')} câu
          </p>
        </div>
        {exam.cover && <img src={exam.cover} alt="" />}
      </header>
      <ul>
        {rows.map(({ quiz, progress }) => (
          <li key={quiz.id}>
            <a href={quizHref(exam.id, quiz.id)}>
              <strong>{quiz.title}</strong>
              <span className={styles.meter} aria-hidden="true">
                <i style={{ width: `${(100 * progress.answered) / quiz.questionCount}%` }} />
              </span>
              <span>{progress.answered > 0 ? `${progress.answered}/${quiz.questionCount} câu` : 'Chưa làm'}</span>
            </a>
          </li>
        ))}
        {exam.hasReference && (
          <li>
            <a href={referenceHref(exam.id)}>
              <strong>Tài liệu ôn tập</strong>
              <Icon name="book" />
            </a>
          </li>
        )}
      </ul>
    </section>
  )
}

import { type CSSProperties, useState } from 'react'
import { examTransition, quizHref, referenceHref } from '../app/router.ts'
import { type Exam, exams } from '../content/catalog.ts'
import type { QuizMeta } from '../content/schema.ts'
import { useKeptScroll } from '../lib/useKeptScroll.ts'
import { type Progress, readProgress } from '../quiz/model/sessionStore.ts'
import { Icon } from '../ui/Icon.tsx'
import { ThemeButton } from '../ui/ThemeButton.tsx'
import styles from './HomePage.module.css'

interface QuizEntry {
  exam: Exam
  quiz: QuizMeta
  progress: Progress
}

const count = (n: number) => n.toLocaleString('vi-VN')

function readEntries(): QuizEntry[] {
  return exams.flatMap((exam) =>
    exam.quizzes.map((quiz) => ({ exam, quiz, progress: readProgress(exam.id, quiz.id) })),
  )
}

function findLatest(entries: QuizEntry[]): QuizEntry | undefined {
  return entries
    .filter((entry) => entry.progress.answered > 0)
    .reduce<QuizEntry | undefined>(
      (latest, entry) => (latest && latest.progress.updatedAt >= entry.progress.updatedAt ? latest : entry),
      undefined,
    )
}

const isUnfinished = ({ quiz, progress }: QuizEntry) => progress.answered < quiz.questionCount

export function HomePage() {
  useKeptScroll('home')
  // Progress only changes inside a quiz, so reading it when home opens is enough.
  const [entries] = useState(readEntries)
  const latest = findLatest(entries)
  const answered = entries.reduce((sum, { progress }) => sum + progress.answered, 0)
  const total = entries.reduce((sum, { quiz }) => sum + quiz.questionCount, 0)

  return (
    <main className={styles.page}>
      <title>Ôn thi</title>
      <header className={styles.header}>
        <h1>Hôm nay ôn gì?</h1>
        <div className={styles.side}>
          <p>
            <strong>{count(answered)}</strong> / {count(total)} câu đã làm
          </p>
          <ThemeButton />
          {latest && <Resume {...latest} />}
        </div>
      </header>

      <div className={styles.posters}>
        {exams.map((exam, i) => (
          <Poster key={exam.id} exam={exam} position={i} entries={entries.filter((entry) => entry.exam === exam)} />
        ))}
      </div>
    </main>
  )
}

function Resume(entry: QuizEntry) {
  const { exam, quiz, progress } = entry
  return (
    <a className={styles.resume} data-accent={exam.color} href={quizHref(exam.id, quiz.id)}>
      <span>
        {isUnfinished(entry) ? 'Làm tiếp' : 'Xem lại'} {exam.label}, {quiz.title}
        <small>
          {progress.answered}/{quiz.questionCount} câu
        </small>
      </span>
      <i>
        <Icon name="right" />
      </i>
    </a>
  )
}

/** An exam as a poster. The whole poster opens the next unfinished quiz; the
    numbered rings, which fill with progress, open each one. */
function Poster({ exam, entries, position }: { exam: Exam; entries: QuizEntry[]; position: number }) {
  const next = entries.find(isUnfinished) ?? entries[0]
  const style = { '--position': position, ...examTransition(exam.id) } as CSSProperties
  return (
    <section className={styles.poster} data-accent={exam.color} style={style}>
      {exam.cover && <img src={exam.cover} alt="" />}
      <h2>{next ? <a href={quizHref(exam.id, next.quiz.id)}>{exam.name}</a> : exam.name}</h2>
      <ul aria-label={`Các đề ${exam.label}`}>
        {entries.map(({ quiz, progress }, i) => (
          <li key={quiz.id}>
            <a
              className={styles.ring}
              href={quizHref(exam.id, quiz.id)}
              style={{ '--done': progress.answered / quiz.questionCount } as CSSProperties}
              aria-label={`${quiz.title}, đã làm ${progress.answered}/${quiz.questionCount} câu`}
              title={`${quiz.title}: ${progress.answered}/${quiz.questionCount} câu`}
            >
              <span>{i + 1}</span>
            </a>
          </li>
        ))}
        {exam.hasReference && (
          <li>
            <a className={styles.reference} href={referenceHref(exam.id)} aria-label={`Tài liệu ${exam.label}`}>
              <Icon name="book" />
              <span>Tài liệu</span>
            </a>
          </li>
        )}
      </ul>
    </section>
  )
}

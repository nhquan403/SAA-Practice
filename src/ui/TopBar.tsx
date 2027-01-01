import type { ReactNode } from 'react'
import { homeHref, navigate, quizHref, referenceHref } from '../app/router.ts'
import type { Exam } from '../content/catalog.ts'
import { Icon } from './Icon.tsx'
import { ThemeButton } from './ThemeButton.tsx'
import styles from './TopBar.module.css'

interface Props {
  exam: Exam
  /** Address of the page shown, to preselect it. */
  current: string
  /** Extra buttons, placed before the theme button. */
  children?: ReactNode
}

/** The bar over every quiz and reference page: back to home, and the exam's other pages. */
export function TopBar({ exam, current, children }: Props) {
  return (
    <div className={styles.bar}>
      <a className={styles.home} href={homeHref} aria-label="Tất cả đề">
        <Icon name="left" />
        <span>Tất cả đề</span>
      </a>
      <span className={styles.select}>
        <select aria-label="Chọn đề" value={current} onChange={(e) => navigate(e.target.value)}>
          {exam.quizzes.map((quiz) => (
            <option key={quiz.id} value={quizHref(exam.id, quiz.id)}>
              {exam.label} · {quiz.title}
            </option>
          ))}
          {exam.hasReference && <option value={referenceHref(exam.id)}>{exam.label} · Tài liệu</option>}
        </select>
        <Icon name="chevron" size={18} />
      </span>
      {children}
      <ThemeButton />
    </div>
  )
}

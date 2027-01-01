import { homeHref, navigate, quizHref, referenceHref } from '../app/router.ts'
import type { Exam } from '../content/catalog.ts'
import { Icon } from './Icon.tsx'
import { ThemeButton } from './ThemeButton.tsx'
import styles from './TopBar.module.css'

// More quizzes than this do not fit as a row of numbers.
const MAX_PILLS = 10

interface Props {
  exam: Exam
  /** Address of the page shown, to mark it as the current one. */
  current: string
}

/** The bar over every quiz and reference page: back to home, and the exam's other pages. */
export function TopBar({ exam, current }: Props) {
  const pages = exam.quizzes.map((quiz, i) => ({
    href: quizHref(exam.id, quiz.id),
    title: quiz.title,
    short: String(i + 1),
  }))
  if (exam.hasReference) pages.push({ href: referenceHref(exam.id), title: 'Tài liệu', short: 'Tài liệu' })
  const pills = exam.quizzes.length <= MAX_PILLS

  return (
    <div className={styles.bar} data-page-top data-pills={pills}>
      <a className={styles.home} href={homeHref} aria-label="Tất cả đề">
        <Icon name="left" />
        <span>Tất cả đề</span>
      </a>
      <strong className={styles.exam}>{exam.label}</strong>
      {pills && (
        <nav className={styles.pills} aria-label={`Các đề ${exam.label}`}>
          {pages.map(({ href, title, short }) => (
            <a key={href} href={href} aria-label={title} aria-current={href === current ? 'page' : undefined}>
              {short}
            </a>
          ))}
        </nav>
      )}
      <span className={styles.select}>
        <select aria-label="Chọn đề" value={current} onChange={(e) => navigate(e.target.value)}>
          {pages.map(({ href, title }) => (
            <option key={href} value={href}>
              {exam.label} · {title}
            </option>
          ))}
        </select>
        <Icon name="chevron" size={18} />
      </span>
      <ThemeButton />
    </div>
  )
}

import { Suspense, use } from 'react'
import { loadNotes } from '../../content/catalog.ts'
import { Disclosure } from '../../ui/Disclosure.tsx'
import { Html } from '../../ui/Html.tsx'
import { QuestionRefs } from './QuestionRefs.tsx'
import styles from './StudyNotes.module.css'

interface Props {
  examId: string
  quizId: string
  onOpenQuestion: (number: number) => void
}

/** The quiz's study panels. Their file is only fetched once one is opened. */
export function StudyNotes(props: Props) {
  return (
    <>
      <Disclosure icon="book" title="Kiến thức cần nhớ và mẹo làm bài">
        <Suspense fallback={null}>
          <Knowledge {...props} />
        </Suspense>
      </Disclosure>
      <Disclosure icon="help" title="Vì sao các đáp án sai lại sai">
        <Suspense fallback={null}>
          <WrongAnswers {...props} />
        </Suspense>
      </Disclosure>
    </>
  )
}

const sectionId = (index: number) => `note-${index + 1}`

function Knowledge({ examId, quizId }: Props) {
  const { intro, sections } = use(loadNotes(examId, quizId))
  return (
    <div className={styles.notes}>
      <Html html={intro} />
      <nav className={styles.contents} aria-label="Mục lục kiến thức">
        {sections.map(({ title }, i) => (
          <button key={title} type="button" onClick={() => document.getElementById(sectionId(i))?.scrollIntoView()}>
            {i + 1}. {title}
          </button>
        ))}
      </nav>
      {sections.map(({ title, html }, i) => (
        <section key={title} id={sectionId(i)}>
          <h3>{title}</h3>
          <Html html={html} />
        </section>
      ))}
    </div>
  )
}

function WrongAnswers({ examId, quizId, onOpenQuestion }: Props) {
  const { wrongAnswers = [] } = use(loadNotes(examId, quizId))
  return (
    <ul className={styles.wrong}>
      {wrongAnswers.map(({ question, items }) => (
        <li key={question}>
          <QuestionRefs numbers={[question]} onOpen={onOpenQuestion} />
          <ul>
            {items.map((item) => (
              <Html key={item} as="li" html={item} />
            ))}
          </ul>
        </li>
      ))}
    </ul>
  )
}

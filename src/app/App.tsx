import { Suspense } from 'react'
import { quizKey } from '../content/catalog.ts'
import { HomePage } from '../home/HomePage.tsx'
import { QuizPage } from '../quiz/QuizPage.tsx'
import { ReferencePage } from '../reference/ReferencePage.tsx'
import styles from './App.module.css'
import { ErrorBoundary } from './ErrorBoundary.tsx'
import { useRoute } from './router.ts'

export function App() {
  const route = useRoute()
  if (route.page === 'home') return <HomePage />

  const { exam } = route
  const key = route.page === 'quiz' ? quizKey(exam.id, route.quiz.id) : exam.id
  return (
    <div data-accent={exam.color}>
      {/* Keyed by page: each quiz gets its own state and its own chance to load. */}
      <ErrorBoundary key={key}>
        <Suspense fallback={<div className={styles.loading} />}>
          {route.page === 'quiz' ? (
            <QuizPage exam={exam} meta={route.quiz} openQuestion={route.question} />
          ) : (
            <ReferencePage exam={exam} />
          )}
        </Suspense>
      </ErrorBoundary>
    </div>
  )
}

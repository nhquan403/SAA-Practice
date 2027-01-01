import { Suspense } from 'react'
import { quizKey } from '../content/catalog.ts'
import { HomePage } from '../home/HomePage.tsx'
import { QuizPage } from '../quiz/QuizPage.tsx'
import styles from './App.module.css'
import { ErrorBoundary } from './ErrorBoundary.tsx'
import { useRoute } from './router.ts'

export function App() {
  const route = useRoute()
  if (route.page === 'home') return <HomePage />

  const { exam, quiz } = route
  return (
    <div data-accent={exam.color}>
      {/* Keyed by quiz: each gets its own state and its own chance to load. */}
      <ErrorBoundary key={quizKey(exam.id, quiz.id)}>
        <Suspense fallback={<div className={styles.loading} />}>
          <QuizPage exam={exam} meta={quiz} />
        </Suspense>
      </ErrorBoundary>
    </div>
  )
}

import { use, useEffect, useEffectEvent, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { examTransition, quizHref, replaceAddress } from '../app/router.ts'
import { type Exam, hasNotes, loadQuiz, quizKey } from '../content/catalog.ts'
import type { Question, QuizMeta } from '../content/schema.ts'
import { Disclosure } from '../ui/Disclosure.tsx'
import { ScrollToEnd } from '../ui/ScrollToEnd.tsx'
import { TopBar } from '../ui/TopBar.tsx'
import { AttemptHistory } from './components/AttemptHistory.tsx'
import { Dock } from './components/Dock.tsx'
import { ExamResults } from './components/ExamResults.tsx'
import { ExplanationDialog } from './components/ExplanationDialog.tsx'
import { ModeSwitch } from './components/ModeSwitch.tsx'
import { ProgressBar } from './components/ProgressBar.tsx'
import { QuestionCard } from './components/QuestionCard.tsx'
import { QuestionList } from './components/QuestionList.tsx'
import { StudyNotes } from './components/StudyNotes.tsx'
import { throwConfetti } from './confetti.ts'
import { isCorrect, scorePercent } from './model/grading.ts'
import { nextStep } from './model/nextStep.ts'
import { pickOf, tally } from './model/session.ts'
import styles from './QuizPage.module.css'
import { useQuizKeys } from './useQuizKeys.ts'
import { useQuizSession } from './useQuizSession.ts'
import { useView } from './useView.ts'

interface Props {
  exam: Exam
  meta: QuizMeta
  /** Permanent number of a question to open at, from a link. */
  openQuestion: number | undefined
}

const cardId = (questionId: string) => `question-${questionId}`

export function QuizPage({ exam, meta, openQuestion }: Props) {
  const quiz = use(loadQuiz(exam.id, meta.id))
  const quizSession = useQuizSession(exam, meta, quiz)
  const { session, streak, historySave, pick, check, goTo, submit, setMode, restart } = quizSession
  const [view, setView] = useView()
  const [explained, setExplained] = useState<Question>()
  // What to animate: the way to the question just opened, or its fresh grade.
  const [motion, setMotion] = useState<'forward' | 'back' | 'graded'>()
  const studyRef = useRef<HTMLDivElement>(null)
  const resultsRef = useRef<HTMLElement>(null)

  /** The questions as shown, with their permanent numbers. */
  const shown = useMemo(() => {
    const byId = new Map(quiz.questions.map((question, i) => [question.id, { question, number: i + 1 }]))
    return session.questionOrder.flatMap((id) => byId.get(id) ?? [])
  }, [quiz, session.questionOrder])
  const currentIndex = session.questionOrder.indexOf(session.currentId)
  const current = shown[currentIndex]
  const counts = tally(session, quiz)

  function show(id: string) {
    goTo(id)
    if (view === 'focus') window.scrollTo({ top: 0, behavior: 'instant' })
    else document.getElementById(cardId(id))?.scrollIntoView({ behavior: 'instant' })
  }

  function open(id: string | undefined) {
    if (id === undefined) return
    const distance = session.questionOrder.indexOf(id) - currentIndex
    setMotion(distance === 0 ? undefined : distance > 0 ? 'forward' : 'back')
    show(id)
  }

  const openNumber = (number: number) => open(quiz.questions[number - 1]?.id)

  function checkAnswer(question: Question) {
    check(question)
    setMotion('graded')
    if (isCorrect(question, pickOf(session, question.id))) {
      throwConfetti(streak > 1 ? 90 : 45, window.innerHeight - 90)
    }
  }

  function runNextStep() {
    const step = nextStep(session)
    switch (step.type) {
      case 'check':
        if (step.enabled && current) checkAnswer(current.question)
        break
      case 'next':
      case 'firstBlank':
        open(step.id)
        break
      case 'submit':
        submit()
        break
      case 'study':
        studyRef.current?.scrollIntoView()
    }
  }

  useQuizKeys(view === 'focus', {
    onEnter: runNextStep,
    onStep: (direction) => open(session.questionOrder[currentIndex + direction]),
    onOption: (position) => {
      const option = session.optionOrder[session.currentId]?.[position]
      if (current && option !== undefined) pick(current.question, option)
    },
  })

  // Start at the question asked for by a link, or where the reader stopped. The
  // number then leaves the address, so following the same link again works.
  const arrive = useEffectEvent(() => {
    if (openQuestion === undefined) show(session.currentId)
    else {
      show(quiz.questions[openQuestion - 1]?.id ?? session.currentId)
      replaceAddress(quizHref(exam.id, meta.id))
    }
  })
  useLayoutEffect(() => arrive(), [view])
  useEffect(() => {
    if (openQuestion !== undefined) arrive()
  }, [openQuestion])

  // In the full list, the question under the reader's eyes is the current one.
  const onSeen = useEffectEvent((id: string) => goTo(id))
  useEffect(() => {
    if (view !== 'list') return
    const observer = new IntersectionObserver(
      (entries) => {
        const seen = entries.find((entry) => entry.isIntersecting)
        if (seen) onSeen(seen.target.id.replace(/^question-/, ''))
      },
      { rootMargin: '-20% 0px -79% 0px' },
    )
    for (const id of session.questionOrder) {
      const card = document.getElementById(cardId(id))
      if (card) observer.observe(card)
    }
    return () => observer.disconnect()
  }, [view, session.questionOrder])

  const onSubmitted = useEffectEvent(() => {
    resultsRef.current?.scrollIntoView()
    const passed = scorePercent(counts.correct, shown.length) >= exam.passPercent
    if (passed) throwConfetti(220, window.innerHeight * 0.55)
  })
  const justSubmitted = historySave !== 'none'
  useEffect(() => {
    if (justSubmitted) onSubmitted()
  }, [justSubmitted])

  if (!current) return null

  const controls = <ModeSwitch mode={session.mode} onChange={setMode} onRestart={restart} />
  const visible = view === 'focus' ? [current] : shown

  return (
    <div className={styles.page} data-view={view}>
      <title>{`${meta.title} · ${exam.label}`}</title>
      <header className={styles.header}>
        <TopBar exam={exam} current={quizHref(exam.id, meta.id)} />
        <ProgressBar session={session} questions={shown} counts={counts} passPercent={exam.passPercent} />
      </header>
      <div className={styles.field} style={examTransition(exam.id)} />

      <main className={styles.main}>
        <div className={styles.heading}>
          <p>
            {exam.name}, {meta.title}
          </p>
          <h1>
            {view === 'focus' ? (
              <>
                Câu <b key={session.currentId}>{currentIndex + 1}</b>
                <span>/{shown.length}</span>
              </>
            ) : (
              meta.title
            )}
          </h1>
          <div className={styles.controls}>{controls}</div>
        </div>

        <div className={styles.questions} data-motion={motion}>
          {visible.map(({ question, number }) => (
            <QuestionCard
              key={question.id}
              id={cardId(question.id)}
              session={session}
              question={question}
              number={number}
              position={view === 'list' ? session.questionOrder.indexOf(question.id) + 1 : undefined}
              onPick={pick}
              onExplain={setExplained}
            />
          ))}
        </div>

        {session.submitted && (
          <ExamResults
            ref={resultsRef}
            counts={counts}
            total={shown.length}
            passPercent={exam.passPercent}
            historyFailed={historySave === 'failed'}
            onOpenQuestion={openNumber}
          />
        )}

        <div ref={studyRef} className={styles.study}>
          {hasNotes(exam.id, meta.id) && (
            <StudyNotes examId={exam.id} quizId={meta.id} onOpenQuestion={openNumber} />
          )}
          <Disclosure icon="history" title="Lịch sử thi thử">
            <AttemptHistory key={historySave} quizId={quizKey(exam.id, meta.id)} onOpenQuestion={openNumber} />
          </Disclosure>
          {exam.source && (
            <p className={styles.source}>
              Nguồn:{' '}
              <a href={exam.source.url} target="_blank" rel="noopener noreferrer">
                {exam.source.name}
              </a>
            </p>
          )}
        </div>
      </main>

      {view === 'list' && <ScrollToEnd />}
      <Dock
        session={session}
        question={current.question}
        answered={counts.answered}
        streak={streak}
        showKeys={view === 'focus'}
        onStep={(direction) => open(session.questionOrder[currentIndex + direction])}
        onExplain={() => setExplained(current.question)}
        onNext={runNextStep}
      />
      <QuestionList
        session={session}
        questions={shown}
        counts={counts}
        passPercent={exam.passPercent}
        view={view}
        onOpen={open}
        onViewChange={setView}
      >
        {controls}
      </QuestionList>
      <ExplanationDialog question={explained} onClose={() => setExplained(undefined)} />
    </div>
  )
}

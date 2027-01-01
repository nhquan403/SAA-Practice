import { useEffect, useReducer } from 'react'
import Art from './Art.jsx'
import { shelvesOf } from './progress.js'

export default function Home({ courses, morphId, lastKey, actions, onOpen }) {
  // Quiz pages save from inside their frames; refresh the rings when they do.
  const [, refresh] = useReducer((n) => n + 1, 0)
  useEffect(() => {
    window.addEventListener('storage', refresh)
    return () => window.removeEventListener('storage', refresh)
  }, [])

  const shelves = shelvesOf(courses)
  const allQuizzes = shelves.flatMap((s) => s.quizzes)
  const answered = allQuizzes.reduce((sum, q) => sum + q.done, 0)
  const total = allQuizzes.reduce((sum, q) => sum + q.course.questions, 0)
  const last = allQuizzes.find((q) => q.key === lastKey && q.done > 0)

  return (
    <main className="home">
      <header className="home-head">
        <h1>Hôm nay ôn gì?</h1>
        <div className="home-side">
          {actions}
          <p>
            <strong>{answered.toLocaleString('vi-VN')}</strong> / {total.toLocaleString('vi-VN')} câu đã làm
          </p>
          {last && (
            <button
              type="button"
              className="resume"
              data-course={last.course.id}
              onClick={() => onOpen(last.key)}
            >
              <span>
                {last.done < last.course.questions ? 'Làm tiếp' : 'Xem lại'} {last.course.label}, {last.label}
                <small>
                  {last.done}/{last.course.questions} câu
                </small>
              </span>
              <span className="icon icon-right" aria-hidden="true" />
            </button>
          )}
        </div>
      </header>

      <div className="posters">
        {shelves.map(({ course, quizzes, reference }, i) => {
          const next = quizzes.find((q) => q.done < course.questions) ?? quizzes[0]
          return (
            <section
              key={course.id}
              className={`poster poster-${course.id}`}
              data-course={course.id}
              style={{ '--i': i, viewTransitionName: course.id === morphId ? 'course' : undefined }}
            >
              <Art course={course.id} />
              {/* The name's button covers the whole poster; the rings sit above it. */}
              <h2>
                <button type="button" onClick={() => onOpen(next.key)}>
                  {course.name}
                </button>
              </h2>
              <ul className="rings" aria-label={`Các đề ${course.label}`}>
                {quizzes.map((q) => (
                  <li key={q.key}>
                    <button
                      type="button"
                      className="ring"
                      style={{ '--done': q.done / course.questions }}
                      aria-label={`${q.label}, đã làm ${q.done}/${course.questions} câu`}
                      title={`${q.label}: ${q.done}/${course.questions} câu`}
                      onClick={() => onOpen(q.key)}
                    >
                      <span>{q.id}</span>
                    </button>
                  </li>
                ))}
                {reference && (
                  <li>
                    <button
                      type="button"
                      className="ring-reference"
                      aria-label={`Tài liệu ${course.label}`}
                      title="Tài liệu"
                      onClick={() => onOpen(`${course.id}:ref`)}
                    >
                      <span className="icon icon-book" aria-hidden="true" />
                      <span className="ring-reference-text">Tài liệu</span>
                    </button>
                  </li>
                )}
              </ul>
            </section>
          )
        })}
      </div>
    </main>
  )
}

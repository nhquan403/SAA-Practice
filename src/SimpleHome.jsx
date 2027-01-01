import { useEffect, useReducer, useState } from 'react'
import Art from './Art.jsx'
import { shelvesOf } from './progress.js'

function Progress({ done, total }) {
  return (
    <span className="progress" aria-hidden="true">
      <i style={{ width: `${(100 * done) / total}%` }} />
    </span>
  )
}

// The plain home: pick a course, then a quiz from its list.
export default function SimpleHome({ courses, startId, lastKey, actions, onOpen }) {
  const [, refresh] = useReducer((n) => n + 1, 0)
  useEffect(() => {
    window.addEventListener('storage', refresh)
    return () => window.removeEventListener('storage', refresh)
  }, [])
  const [courseId, setCourseId] = useState(startId)

  const shelves = shelvesOf(courses)
  const { course, quizzes, reference } = shelves.find((s) => s.course.id === courseId)
  const last = shelves.flatMap((s) => s.quizzes).find((q) => q.key === lastKey && q.done > 0)

  return (
    <main className="simple-home">
      <div className="simple-column">
        <header className="simple-head">
          <h1>Chọn đề để ôn</h1>
          {actions}
        </header>

        {last && (
          <button
            type="button"
            className="simple-resume"
            data-course={last.course.id}
            onClick={() => onOpen(last.key)}
          >
            <span>
              {last.done < last.course.questions ? 'Làm tiếp' : 'Xem lại'} {last.course.label}, {last.label}
              <small>
                Đã làm {last.done}/{last.course.questions} câu
              </small>
            </span>
            <span className="icon icon-right" aria-hidden="true" />
          </button>
        )}

        <div className="simple-courses" role="group" aria-label="Khoá học">
          {courses.map((c) => (
            <button
              key={c.id}
              type="button"
              data-course={c.id}
              aria-pressed={c.id === courseId}
              onClick={() => setCourseId(c.id)}
            >
              {c.label}
            </button>
          ))}
        </div>

        <section className="simple-course" data-course={courseId}>
          <header>
            <h2>{course.name}</h2>
            <p>
              {quizzes.length} đề, mỗi đề {course.questions} câu
            </p>
            <Art course={courseId} />
          </header>
          <ul>
            {quizzes.map((q) => (
              <li key={q.key}>
                <button type="button" onClick={() => onOpen(q.key)}>
                  <strong>{q.label}</strong>
                  <Progress done={q.done} total={course.questions} />
                  <span>{q.done ? `${q.done}/${course.questions} câu` : 'Chưa làm'}</span>
                </button>
              </li>
            ))}
            {reference && (
              <li>
                <button type="button" onClick={() => onOpen(`${courseId}:ref`)}>
                  <strong>Tài liệu ôn tập</strong>
                  <span className="icon icon-book" aria-hidden="true" />
                </button>
              </li>
            )}
          </ul>
        </section>
      </div>
    </main>
  )
}

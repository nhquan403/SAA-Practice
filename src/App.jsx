import { useEffect, useState } from 'react'

function quizTabs(dir, count = 6) {
  return Array.from({ length: count }, (_, i) => ({
    id: i + 1,
    label: `Quiz ${i + 1}`,
    src: `${dir}quizzes/quiz-${i + 1}.html`,
  }))
}

const COURSES = [
  {
    id: 'saa',
    label: 'AWS SAA',
    title: 'AWS SAA Practice',
    tabs: [...quizTabs(''), { id: 'ref', label: 'Tài liệu', src: 'reference.html' }],
  },
  {
    id: 'claude',
    label: 'Claude Developer',
    title: 'Claude Developer Practice',
    tabs: [
      ...quizTabs('claude-dev/'),
      { id: 'ref', label: 'Tài liệu', src: 'claude-dev/reference.html' },
    ],
  },
  {
    id: 'ccar',
    label: 'Architect Pro',
    title: 'Claude Architect Pro Practice',
    tabs: [
      ...quizTabs('claude-architect/', 3),
      { id: 'ref', label: 'Tài liệu', src: 'claude-architect/reference.html' },
    ],
  },
  {
    id: 'ccarf',
    label: 'Architect Foundations',
    title: 'Claude Architect Foundations Practice',
    tabs: [
      ...quizTabs('claude-architect-foundations/'),
      { id: 'ref', label: 'Tài liệu', src: 'claude-architect-foundations/reference.html' },
    ],
  },
  {
    id: 'ccao',
    label: 'Claude Associate',
    title: 'Claude Associate Practice',
    tabs: quizTabs('claude-associate/', 6),
  },
]

// Every tab of every course in one fixed order; `key` is unique across courses.
const ALL_TABS = COURSES.flatMap((c) =>
  c.tabs.map((t) => ({ ...t, course: c.id, key: `${c.id}:${t.id}` })),
)

const TAB_STATE_KEY = 'practice-app-tabs'

// public/shared/theme.js reads this key in the shell and in every page; writing
// it from here reaches the already-open frames through the storage event.
const THEME_KEY = 'claude-dev-theme'

function readSavedTheme() {
  try {
    return localStorage.getItem(THEME_KEY) === 'dark' ? 'dark' : 'light'
  } catch {
    return 'light'
  }
}

// Mobile browsers discard background tabs and reload them on return; restore
// the course and tab the reader was on. Unknown keys (e.g. a removed tab) fall
// back to the defaults.
function readSavedTabs() {
  const defaults = {
    courseId: COURSES[0].id,
    activeByCourse: Object.fromEntries(COURSES.map((c) => [c.id, `${c.id}:${c.tabs[0].id}`])),
  }
  try {
    const saved = JSON.parse(localStorage.getItem(TAB_STATE_KEY))
    const validKey = (key) => ALL_TABS.some((t) => t.key === key)
    if (!saved || !COURSES.some((c) => c.id === saved.courseId)) return defaults
    for (const c of COURSES) {
      const key = saved.activeByCourse?.[c.id]
      if (validKey(key) && key.startsWith(`${c.id}:`)) defaults.activeByCourse[c.id] = key
    }
    defaults.courseId = saved.courseId
  } catch {
    // Unreadable or blocked storage: start from the defaults.
  }
  return defaults
}

export default function App() {
  const [initial] = useState(readSavedTabs)
  const [courseId, setCourseId] = useState(initial.courseId)
  // Last tab opened in each course, so switching course and back returns to it.
  const [activeByCourse, setActiveByCourse] = useState(initial.activeByCourse)
  const [loaded, setLoaded] = useState(() => new Set([initial.activeByCourse[initial.courseId]]))

  const [theme, setTheme] = useState(readSavedTheme)

  const course = COURSES.find((c) => c.id === courseId)
  const activeKey = activeByCourse[courseId]

  function toggleTheme() {
    const next = theme === 'dark' ? 'light' : 'dark'
    setTheme(next)
    try {
      localStorage.setItem(THEME_KEY, next)
    } catch {
      // Storage blocked: the open frames keep their current theme.
    }
  }

  useEffect(() => {
    document.title = course.title
  }, [course])

  // The quiz list scrolls sideways on narrow screens; keep the selected one in
  // view (e.g. after a reload restores a quiz near the end).
  useEffect(() => {
    document
      .querySelector('.quiz-link[aria-current]')
      ?.scrollIntoView({ block: 'nearest', inline: 'nearest' })
  }, [courseId, activeKey])

  // theme-color matches the navigation's background (--bg-card).
  useEffect(() => {
    document.documentElement.dataset.theme = theme
    document
      .querySelector('meta[name="theme-color"]')
      ?.setAttribute('content', theme === 'light' ? '#ffffff' : '#182030')
  }, [theme])

  useEffect(() => {
    try {
      localStorage.setItem(TAB_STATE_KEY, JSON.stringify({ courseId, activeByCourse }))
    } catch {
      // Storage full or blocked: the tab just isn't remembered.
    }
  }, [courseId, activeByCourse])

  // Keep `selectTab` the only writer of the active tab. Activating a tab
  // without also marking it loaded would render an empty stage with no error.
  function selectTab(key) {
    const tabCourse = key.split(':')[0]
    setCourseId(tabCourse)
    setActiveByCourse((prev) => ({ ...prev, [tabCourse]: key }))
    // Copy before adding: mutating `prev` in place would return the same
    // reference, React would bail out, and the new tab would never mount.
    setLoaded((prev) => (prev.has(key) ? prev : new Set(prev).add(key)))
  }

  return (
    <div className="app">
      <nav className="sidebar" aria-label="Khoá học và quiz">
        <div className="brand">
          <img src={`${import.meta.env.BASE_URL}favicon.svg`} alt="" width="32" height="32" />
          <span>Ôn thi</span>
        </div>

        {/* Narrow screens pick the course here; wide ones use the list below. */}
        <select
          className="course-select"
          aria-label="Chọn khoá học"
          value={courseId}
          onChange={(e) => selectTab(activeByCourse[e.target.value])}
        >
          {COURSES.map((c) => (
            <option key={c.id} value={c.id}>
              {c.label}
            </option>
          ))}
        </select>

        <button
          type="button"
          className="theme-toggle"
          aria-label={theme === 'dark' ? 'Chuyển sang nền sáng' : 'Chuyển sang nền tối'}
          title={theme === 'dark' ? 'Nền sáng' : 'Nền tối'}
          onClick={toggleTheme}
        >
          <span className={`icon ${theme === 'dark' ? 'icon-sun' : 'icon-moon'}`} aria-hidden="true" />
        </button>

        <ul className="courses">
          {COURSES.map((c) => {
            const open = c.id === courseId
            return (
              <li key={c.id} className={open ? 'course course-open' : 'course'}>
                <button
                  type="button"
                  className="course-link"
                  aria-expanded={open}
                  onClick={() => selectTab(activeByCourse[c.id])}
                >
                  {c.label}
                  <span className="icon icon-chevron" aria-hidden="true" />
                </button>
                {open && (
                  <ul className="quiz-list">
                    {c.tabs.map((t) => {
                      const key = `${c.id}:${t.id}`
                      return (
                        <li key={key}>
                          <button
                            type="button"
                            className="quiz-link"
                            aria-current={key === activeKey ? 'page' : undefined}
                            onClick={() => selectTab(key)}
                          >
                            {t.id === 'ref' && <span className="icon icon-book" aria-hidden="true" />}
                            {t.label}
                          </button>
                        </li>
                      )
                    })}
                  </ul>
                )}
              </li>
            )
          })}
        </ul>
      </nav>

      {/*
        A tab loads on first visit and then stays mounted — across course
        switches too — so switching never discards the answers and score
        already entered in a quiz.

        Two invariants keep that true — breaking either silently wipes a user's
        progress, with no error and nothing in the console:

        1. `key={t.key}` must stay. Without it React reuses iframes positionally
           and rewrites `src`, reloading the document.
        2. Mounted tabs must keep a stable order matching ALL_TABS. Filtering a
           fixed list never moves an existing node relative to the others.
           Reordering (e.g. most-recent-first, or active-tab-first) reparents
           the iframe, and reparenting an iframe reloads it.

        Inactive frames are hidden with `visibility`, not `display: none`, which
        would destroy the layout box and reset the reader's scroll position.
      */}
      <div className="stage">
        {ALL_TABS.filter((t) => loaded.has(t.key)).map((t) => (
          <iframe
            key={t.key}
            className={t.key === activeKey ? 'frame' : 'frame frame-inactive'}
            src={`${import.meta.env.BASE_URL}${t.src}`}
            title={`${COURSES.find((c) => c.id === t.course).label} · ${t.label}`}
          />
        ))}
      </div>
    </div>
  )
}

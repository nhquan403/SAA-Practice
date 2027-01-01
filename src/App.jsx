import { useEffect, useState } from 'react'
import { flushSync } from 'react-dom'
import Home from './Home.jsx'
import SimpleHome from './SimpleHome.jsx'
import { readLastQuiz, rememberLastQuiz } from './progress.js'
import { COURSES } from './courses.js'

// Every tab of every course in one fixed order; `key` is unique across courses.
const ALL_TABS = COURSES.flatMap((c) =>
  c.tabs.map((t) => ({ ...t, course: c.id, key: `${c.id}:${t.id}` })),
)

const TAB_STATE_KEY = 'practice-app-tabs'

// public/shared/theme.js reads this key in the shell and in every page; writing
// it from here reaches the already-open frames through the storage event.
const THEME_KEY = 'claude-dev-theme'

// Same route for the choice between the two looks.
const DESIGN_KEY = 'practice-design'

function readSavedDesign() {
  try {
    return localStorage.getItem(DESIGN_KEY) === 'simple' ? 'simple' : 'vivid'
  } catch {
    return 'vivid'
  }
}

function readSavedTheme() {
  try {
    return localStorage.getItem(THEME_KEY) === 'dark' ? 'dark' : 'light'
  } catch {
    return 'light'
  }
}

// Mobile browsers discard background tabs and reload them on return; restore
// the screen, course and tab the reader was on. Unknown keys (e.g. a removed tab) fall
// back to the defaults.
function readSavedTabs() {
  const defaults = {
    atHome: true,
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
    defaults.atHome = saved.atHome !== false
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
  const [atHome, setAtHome] = useState(initial.atHome)
  const [loaded, setLoaded] = useState(
    () => new Set(initial.atHome ? [] : [initial.activeByCourse[initial.courseId]]),
  )
  // Frames whose page has finished rendering; until then the course color shows.
  const [ready, setReady] = useState(() => new Set())

  const [theme, setTheme] = useState(readSavedTheme)
  const [design, setDesign] = useState(readSavedDesign)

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

  function pickDesign(next) {
    setDesign(next)
    try {
      localStorage.setItem(DESIGN_KEY, next)
    } catch {
      // Storage blocked: the open frames keep their current look.
    }
  }

  useEffect(() => {
    document.title = atHome ? 'Ôn thi' : course.title
  }, [course, atHome])

  // theme-color matches what sits under the status bar: the course color, or the
  // page background at home.
  useEffect(() => {
    document.documentElement.dataset.theme = theme
    document.documentElement.dataset.design = design
    const page = theme === 'light' ? '#ffffff' : '#121018'
    document
      .querySelector('meta[name="theme-color"]')
      ?.setAttribute('content', atHome || design === 'simple' ? page : course.color)
  }, [theme, design, atHome, course])

  useEffect(() => {
    try {
      localStorage.setItem(TAB_STATE_KEY, JSON.stringify({ atHome, courseId, activeByCourse }))
    } catch {
      // Storage full or blocked: the tab just isn't remembered.
    }
  }, [atHome, courseId, activeByCourse])

  // Keep `selectTab` the only writer of the active tab. Activating a tab
  // without also marking it loaded would render an empty stage with no error.
  function selectTab(key) {
    const tabCourse = key.split(':')[0]
    setAtHome(false)
    setCourseId(tabCourse)
    setActiveByCourse((prev) => ({ ...prev, [tabCourse]: key }))
    // Copy before adding: mutating `prev` in place would return the same
    // reference, React would bail out, and the new tab would never mount.
    setLoaded((prev) => (prev.has(key) ? prev : new Set(prev).add(key)))
  }

  // Morphs the tapped poster into the quiz screen and back (they share a
  // view-transition-name). Browsers without the API just switch.
  function morph(update) {
    const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (!document.startViewTransition || calm || design === 'simple') update()
    else document.startViewTransition(() => flushSync(update))
  }

  function openFromHome(key) {
    // The poster being opened must be the one carrying the name beforehand.
    flushSync(() => setCourseId(key.split(':')[0]))
    morph(() => selectTab(key))
  }

  // Keyboard shortcuts live inside the page, so hand it the focus.
  function focusFrame(key) {
    document.querySelector(`iframe[data-key="${key}"]`)?.contentWindow?.focus()
  }

  useEffect(() => {
    if (atHome) return
    rememberLastQuiz(activeKey)
    if (ready.has(activeKey)) focusFrame(activeKey)
  }, [atHome, activeKey, ready])

  const themeButton = (
    <button
      type="button"
      className="round-button"
      aria-label={theme === 'dark' ? 'Chuyển sang nền sáng' : 'Chuyển sang nền tối'}
      title={theme === 'dark' ? 'Nền sáng' : 'Nền tối'}
      onClick={toggleTheme}
    >
      <span className={`icon ${theme === 'dark' ? 'icon-sun' : 'icon-moon'}`} aria-hidden="true" />
    </button>
  )

  const designSwitch = (
    <div className="design-switch" role="group" aria-label="Giao diện">
      {[
        ['vivid', 'Bản A'],
        ['simple', 'Bản B'],
      ].map(([id, label]) => (
        <button key={id} type="button" aria-pressed={design === id} onClick={() => pickDesign(id)}>
          {label}
        </button>
      ))}
    </div>
  )
  const actions = (
    <>
      {designSwitch}
      {themeButton}
    </>
  )

  return (
    <div className="app">
      {atHome && design === 'simple' && (
        <SimpleHome
          courses={COURSES}
          startId={courseId}
          lastKey={readLastQuiz()}
          actions={actions}
          onOpen={openFromHome}
        />
      )}
      {atHome && design === 'vivid' && (
        <Home
          courses={COURSES}
          morphId={courseId}
          lastKey={readLastQuiz()}
          actions={actions}
          onOpen={openFromHome}
        />
      )}

      <div className={atHome ? 'player player-hidden' : 'player'} data-course={courseId}>
        <header className="topbar">
          <button type="button" className="home-button" onClick={() => morph(() => setAtHome(true))}>
            <span className="icon icon-left" aria-hidden="true" />
            <span className="home-button-text">Tất cả khoá</span>
          </button>

          <strong className="topbar-title">{course.label}</strong>

          <nav className="quiz-pills" aria-label={`Các đề ${course.label}`}>
            {course.tabs.map((t) => {
              const key = `${course.id}:${t.id}`
              return (
                <button
                  key={key}
                  type="button"
                  className="quiz-pill"
                  aria-label={t.label}
                  aria-current={key === activeKey ? 'page' : undefined}
                  onClick={() => selectTab(key)}
                >
                  {t.id === 'ref' ? t.label : t.id}
                </button>
              )
            })}
          </nav>

          {/* Phones pick the quiz here; the pills need more room. */}
          <select
            className="quiz-select"
            aria-label="Chọn đề"
            value={activeKey}
            onChange={(e) => selectTab(e.target.value)}
          >
            {course.tabs.map((t) => (
              <option key={t.id} value={`${course.id}:${t.id}`}>
                {course.label} · {t.label}
              </option>
            ))}
          </select>

          {actions}
        </header>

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
              data-key={t.key}
              className={[
                'frame',
                t.key !== activeKey && 'frame-inactive',
                !ready.has(t.key) && 'frame-loading',
              ]
                .filter(Boolean)
                .join(' ')}
              onLoad={() => setReady((prev) => new Set(prev).add(t.key))}
              src={`${import.meta.env.BASE_URL}${t.src}`}
              title={`${COURSES.find((c) => c.id === t.course).label} · ${t.label}`}
            />
          ))}
        </div>
      </div>
    </div>
  )
}

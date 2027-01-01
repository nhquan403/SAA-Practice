// Loaded synchronously in <head> by the app shell and every quiz/reference page,
// so the theme and the course color are set before first paint. Light unless the reader picked dark.
(function () {
  // Which course color a framed page wears, by the folder it lives in. The app
  // shell itself matches nothing and colors its own parts.
  const COURSE_BY_FOLDER = {
    'claude-dev': 'claude',
    'claude-architect': 'ccar',
    'claude-architect-foundations': 'ccarf',
    'claude-associate': 'ccao',
  }
  const path = location.pathname.match(/([\w-]+)?\/(?:quizzes\/quiz-\d+|reference)\.html$/)
  if (path) document.documentElement.dataset.course = COURSE_BY_FOLDER[path[1]] || 'saa'

  const KEY = 'claude-dev-theme' // historic name; kept so saved choices survive
  const apply = (value) => {
    document.documentElement.dataset.theme = value === 'dark' ? 'dark' : 'light'
  }
  // Which of the two looks the pages wear: 'simple', or the vivid default.
  const DESIGN_KEY = 'practice-design'
  const applyDesign = (value) => {
    document.documentElement.dataset.design = value === 'simple' ? 'simple' : 'vivid'
  }
  apply(null)
  applyDesign(null)
  try {
    apply(localStorage.getItem(KEY))
    applyDesign(localStorage.getItem(DESIGN_KEY))
  } catch {
    // Storage blocked: stay on the light default.
  }
  // The shell writes the key; open pages in its frames hear about it here.
  window.addEventListener('storage', (e) => {
    if (e.key === KEY) apply(e.newValue)
    if (e.key === DESIGN_KEY) applyDesign(e.newValue)
  })
})()

// Loaded synchronously in <head> by the app shell and every quiz/reference page,
// so the chosen theme is set before first paint. Light unless the reader picked dark.
(function () {
  const KEY = 'claude-dev-theme' // historic name; kept so saved choices survive
  const apply = (value) => {
    document.documentElement.dataset.theme = value === 'dark' ? 'dark' : 'light'
  }
  apply(null)
  try {
    apply(localStorage.getItem(KEY))
  } catch {
    // Storage blocked: stay on the light default.
  }
  // The shell writes the key; open pages in its frames hear about it here.
  window.addEventListener('storage', (e) => {
    if (e.key === KEY) apply(e.newValue)
  })
})()

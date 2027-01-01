const LAST_KEY = 'practice-app-last-quiz'

// How many questions of a quiz have an answer, read from the state its page
// saves (see saveQuizState in the quiz pages).
export function answeredCount(course, quizId) {
  try {
    const state = JSON.parse(localStorage.getItem(`${course.statePrefix}-quiz-${quizId}-state`))
    return Object.values(state?.selected ?? {}).filter((picks) => picks.length > 0).length
  } catch {
    return 0
  }
}

// Each course with its quizzes (and how far each one is) and its reference tab.
export function shelvesOf(courses) {
  return courses.map((course) => ({
    course,
    quizzes: course.tabs
      .filter((t) => t.id !== 'ref')
      .map((t) => ({ ...t, course, key: `${course.id}:${t.id}`, done: answeredCount(course, t.id) })),
    reference: course.tabs.find((t) => t.id === 'ref'),
  }))
}

export function readLastQuiz() {
  try {
    return localStorage.getItem(LAST_KEY)
  } catch {
    return null
  }
}

export function rememberLastQuiz(key) {
  if (key.endsWith(':ref')) return
  try {
    localStorage.setItem(LAST_KEY, key)
  } catch {
    // Storage blocked: home just offers no "continue" button.
  }
}

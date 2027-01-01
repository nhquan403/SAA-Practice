function quizTabs(dir, count) {
  return Array.from({ length: count }, (_, i) => ({
    id: i + 1,
    label: `Quiz ${i + 1}`,
    src: `${dir}quizzes/quiz-${i + 1}.html`,
  }))
}

// `id` picks the color set in public/shared/tokens.css; `color` repeats that
// --course value for the browser's theme-color, which cannot read CSS variables.
// `statePrefix` starts the localStorage keys the course's quiz pages save under,
// and `questions` is how many each of its quizzes has.
export const COURSES = [
  {
    id: 'saa',
    label: 'AWS SAA',
    name: 'AWS Solutions Architect',
    title: 'AWS SAA Practice',
    color: '#ff9838',
    statePrefix: 'saa',
    questions: 65,
    tabs: [...quizTabs('', 6), { id: 'ref', label: 'Tài liệu', src: 'reference.html' }],
  },
  {
    id: 'claude',
    label: 'Claude Developer',
    name: 'Claude Developer',
    title: 'Claude Developer Practice',
    color: '#6ea1ff',
    statePrefix: 'claude-dev',
    questions: 53,
    tabs: [
      ...quizTabs('claude-dev/', 6),
      { id: 'ref', label: 'Tài liệu', src: 'claude-dev/reference.html' },
    ],
  },
  {
    id: 'ccar',
    label: 'Architect Pro',
    name: 'Architect Pro',
    title: 'Claude Architect Pro Practice',
    color: '#2fd6a3',
    statePrefix: 'claude-architect',
    questions: 63,
    tabs: [
      ...quizTabs('claude-architect/', 3),
      { id: 'ref', label: 'Tài liệu', src: 'claude-architect/reference.html' },
    ],
  },
  {
    id: 'ccarf',
    label: 'Architect Foundations',
    name: 'Architect Foundations',
    title: 'Claude Architect Foundations Practice',
    color: '#ff90c2',
    statePrefix: 'claude-architect-foundations',
    questions: 60,
    tabs: [
      ...quizTabs('claude-architect-foundations/', 6),
      { id: 'ref', label: 'Tài liệu', src: 'claude-architect-foundations/reference.html' },
    ],
  },
  {
    id: 'ccao',
    label: 'Claude Associate',
    name: 'Claude Associate',
    title: 'Claude Associate Practice',
    color: '#ffd02e',
    statePrefix: 'claude-associate',
    questions: 60,
    tabs: quizTabs('claude-associate/', 6),
  },
]

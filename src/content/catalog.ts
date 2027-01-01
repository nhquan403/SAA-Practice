import type { ExamFile, Quiz, QuizMeta } from './schema.ts'

// Everything the app knows about its exams comes from the files under content/.
// exam.json files ship with the app; each quiz is a separate chunk, fetched when
// opened, so adding exams does not slow the first load.

export interface Exam extends ExamFile {
  /** Folder name under content/, used in URLs and saved-progress keys. */
  id: string
  /** Address of the optional cover.svg. */
  cover: string | undefined
}

const examFiles = import.meta.glob<ExamFile>('/content/*/exam.json', { eager: true, import: 'default' })
const covers = import.meta.glob<string>('/content/*/cover.svg', { eager: true, import: 'default', query: '?url' })
const quizFiles = import.meta.glob<Quiz>('/content/*/quizzes/*.json', { import: 'default' })

export const exams: Exam[] = Object.entries(examFiles)
  .map(([path, file]) => {
    const id = path.split('/')[2] ?? ''
    return { ...file, id, cover: covers[`/content/${id}/cover.svg`] }
  })
  .sort((a, b) => a.order - b.order)

export function findExam(id: string): Exam | undefined {
  return exams.find((exam) => exam.id === id)
}

export function findQuiz(exam: Exam, id: string): QuizMeta | undefined {
  return exam.quizzes.find((quiz) => quiz.id === id)
}

/** Identifies a quiz across all exams in saved progress and exam history. */
export function quizKey(examId: string, quizId: string): string {
  return `${examId}/${quizId}`
}

// React's use() needs the same promise on every render, so each quiz's promise
// is kept after the first request.
const requests = new Map<string, Promise<Quiz>>()

export function loadQuiz(examId: string, quizId: string): Promise<Quiz> {
  const path = `/content/${examId}/quizzes/${quizId}.json`
  const known = requests.get(path)
  if (known) return known
  const request = quizFiles[path]?.() ?? Promise.reject(new Error(`Không có nội dung ${path}`))
  requests.set(path, request)
  return request
}

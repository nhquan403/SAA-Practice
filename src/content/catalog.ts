import type { ExamFile, Notes, Quiz, QuizMeta, Reference } from './schema.ts'

// Everything the app knows about its exams comes from the files under content/.
// exam.json files ship with the app; quizzes, notes and references are separate
// chunks, fetched when opened, so adding exams does not slow the first load.

export interface Exam extends ExamFile {
  /** Folder name under content/, used in URLs and saved-progress keys. */
  id: string
  hasReference: boolean
  /** Address of the optional cover.svg. */
  cover: string | undefined
}

type Loader<T> = () => Promise<T>

const examFiles = import.meta.glob<ExamFile>('/content/*/exam.json', { eager: true, import: 'default' })
const covers = import.meta.glob<string>('/content/*/cover.svg', { eager: true, import: 'default', query: '?url' })
const quizFiles = import.meta.glob<Quiz>('/content/*/quizzes/*.json', { import: 'default' })
const notesFiles = import.meta.glob<Notes>('/content/*/notes/*.json', { import: 'default' })
const referenceFiles = import.meta.glob<Reference>('/content/*/reference.json', { import: 'default' })

export const exams: Exam[] = Object.entries(examFiles)
  .map(([path, file]) => {
    const id = path.split('/')[2] ?? ''
    return {
      ...file,
      id,
      hasReference: `/content/${id}/reference.json` in referenceFiles,
      cover: covers[`/content/${id}/cover.svg`],
    }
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

export function hasNotes(examId: string, quizId: string): boolean {
  return `/content/${examId}/notes/${quizId}.json` in notesFiles
}

// React's use() needs the same promise on every render, so each file's promise
// is kept after the first request.
const requests = new Map<string, Promise<unknown>>()

function load<T>(files: Record<string, Loader<T>>, path: string): Promise<T> {
  const known = requests.get(path)
  if (known) return known as Promise<T>
  const request = files[path]?.() ?? Promise.reject(new Error(`Không có nội dung ${path}`))
  requests.set(path, request)
  return request
}

export const loadQuiz = (examId: string, quizId: string): Promise<Quiz> =>
  load(quizFiles, `/content/${examId}/quizzes/${quizId}.json`)

export const loadNotes = (examId: string, quizId: string): Promise<Notes> =>
  load(notesFiles, `/content/${examId}/notes/${quizId}.json`)

export const loadReference = (examId: string): Promise<Reference> =>
  load(referenceFiles, `/content/${examId}/reference.json`)

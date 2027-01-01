// Adds a quiz to an exam from a Udemy practice-test export:
//   npm run import-quiz -- <file> --exam saa --quiz quiz-7 [--title "Quiz 7"]
// Running it again with the same --quiz replaces that quiz's questions.
import { existsSync, mkdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { parseArgs } from 'node:util'
import { examSchema, quizSchema } from '../src/content/schema.ts'
import { CONTENT_DIR, readJson, writeJson } from './lib/files.ts'
import { parseUdemyExport } from './lib/udemy.ts'

const { values, positionals } = parseArgs({
  allowPositionals: true,
  options: { exam: { type: 'string' }, quiz: { type: 'string' }, title: { type: 'string' } },
})
const [file] = positionals
if (!file || !values.exam || !values.quiz) {
  console.error('Cách dùng: npm run import-quiz -- <file> --exam <exam> --quiz <quiz> [--title <tên>]')
  process.exit(1)
}

const examDir = join(CONTENT_DIR, values.exam)
const examPath = join(examDir, 'exam.json')
if (!existsSync(examPath)) {
  console.error(`Chưa có ${examPath}. Tạo file này trước, xem docs/adding-content.md.`)
  process.exit(1)
}

const exam = readJson(examPath) as { quizzes: { id: string; title: string; questionCount: number }[] }
const quiz = quizSchema.parse({ questions: parseUdemyExport(readFileSync(file, 'utf8')) })

const known = exam.quizzes.find((q) => q.id === values.quiz)
const entry = {
  id: values.quiz,
  title: values.title ?? known?.title ?? `Quiz ${exam.quizzes.length + 1}`,
  questionCount: quiz.questions.length,
}
if (known) Object.assign(known, entry)
else exam.quizzes.push(entry)
examSchema.parse(exam)

mkdirSync(join(examDir, 'quizzes'), { recursive: true })
writeJson(join(examDir, 'quizzes', `${entry.id}.json`), quiz)
writeJson(examPath, exam)
console.log(`${values.exam}/${entry.id}: ${entry.questionCount} câu (${entry.title})`)

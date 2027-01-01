// Checks every file under content/ against src/content/schema.ts, plus what a
// schema cannot see: files that do not match exam.json and disallowed HTML.
import { existsSync, readdirSync } from 'node:fs'
import { join } from 'node:path'
import type { z } from 'zod'
import { examSchema, notesSchema, quizSchema, referenceSchema } from '../src/content/schema.ts'
import { CONTENT_DIR, readJson } from './lib/files.ts'
import { cleanHtml } from './lib/html.ts'

const problems: string[] = []

function load<T>(schema: z.ZodType<T>, path: string): T | undefined {
  const name = path.slice(CONTENT_DIR.length)
  if (!existsSync(path)) {
    problems.push(`${name}: thiếu file`)
    return undefined
  }
  let json: unknown
  try {
    json = readJson(path)
  } catch (error) {
    problems.push(`${name}: không phải JSON hợp lệ (${String(error)})`)
    return undefined
  }
  const result = schema.safeParse(json)
  if (!result.success) {
    for (const issue of result.error.issues) problems.push(`${name}: ${issue.path.join('.')}: ${issue.message}`)
    return undefined
  }
  checkHtml(result.data, name)
  return result.data
}

function checkHtml(value: unknown, where: string): void {
  if (typeof value === 'string') {
    if (value.includes('<') && cleanHtml(value) !== value) problems.push(`${where}: HTML chưa sạch hoặc có thẻ không cho phép`)
  } else if (value && typeof value === 'object') {
    for (const [key, child] of Object.entries(value)) checkHtml(child, `${where} › ${key}`)
  }
}

function jsonNames(dir: string): string[] {
  if (!existsSync(dir)) return []
  return readdirSync(dir).map((file) => file.replace(/\.json$/, ''))
}

let quizCount = 0
let questionCount = 0
const exams = readdirSync(CONTENT_DIR, { withFileTypes: true }).filter((entry) => entry.isDirectory())

for (const { name } of exams) {
  const dir = join(CONTENT_DIR, name)
  const exam = load(examSchema, join(dir, 'exam.json'))
  if (!exam) continue

  const ids = exam.quizzes.map((q) => q.id)
  if (new Set(ids).size !== ids.length) problems.push(`${name}/exam.json: id quiz bị trùng`)
  for (const folder of ['quizzes', 'notes']) {
    for (const file of jsonNames(join(dir, folder))) {
      if (!ids.includes(file)) problems.push(`${name}/${folder}/${file}.json: không có trong exam.json`)
    }
  }

  for (const meta of exam.quizzes) {
    quizCount++
    const quiz = load(quizSchema, join(dir, 'quizzes', `${meta.id}.json`))
    if (!quiz) continue
    questionCount += quiz.questions.length
    if (quiz.questions.length !== meta.questionCount) {
      problems.push(`${name}/exam.json: ${meta.id} ghi ${meta.questionCount} câu nhưng file có ${quiz.questions.length}`)
    }
    const notesPath = join(dir, 'notes', `${meta.id}.json`)
    const notes = existsSync(notesPath) ? load(notesSchema, notesPath) : undefined
    for (const { question } of notes?.wrongAnswers ?? []) {
      if (question > quiz.questions.length) problems.push(`${name}/notes/${meta.id}.json: không có câu Q${question}`)
    }
  }

  const referencePath = join(dir, 'reference.json')
  const reference = existsSync(referencePath) ? load(referenceSchema, referencePath) : undefined
  for (const source of JSON.stringify(reference ?? {}).matchAll(/"(\d+)·(Q\d+(?:,Q\d+)*)/g)) {
    const count = exam.quizzes[Number(source[1]) - 1]?.questionCount ?? 0
    const numbers = source[2]?.split(',').map((q) => Number(q.slice(1))) ?? []
    if (numbers.some((n) => n > count)) problems.push(`${name}/reference.json: không có câu ${source[0].slice(1)}`)
  }
}

if (problems.length > 0) {
  console.error(problems.map((p) => `✗ ${p}`).join('\n'))
  process.exit(1)
}
console.log(`✓ ${exams.length} kỳ thi, ${quizCount} đề, ${questionCount} câu hỏi hợp lệ`)

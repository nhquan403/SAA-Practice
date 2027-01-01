import { z } from 'zod'

// The shape of every file under content/. The app imports only the types (so zod
// stays out of the bundle); `npm run validate` checks the files against the
// schemas.

/** An HTML fragment, limited to the tags scripts/lib/html.ts allows. */
const html = z.string().min(1)
const slug = z.string().regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, 'chỉ dùng chữ thường, số và dấu gạch nối')

export const COLORS = ['orange', 'blue', 'green', 'pink', 'yellow'] as const

/** content/<exam>/exam.json */
export const examSchema = z.strictObject({
  /** Short name for headers and pickers. */
  label: z.string().min(1),
  name: z.string().min(1),
  color: z.enum(COLORS),
  passPercent: z.number().min(1).max(100),
  /** Position among the exams; lower comes first. */
  order: z.number(),
  /** Where the questions come from, credited at the foot of each quiz. */
  source: z.strictObject({ name: z.string().min(1), url: z.url() }).optional(),
  quizzes: z
    .array(
      z.strictObject({
        /** File name in quizzes/, and part of the saved-progress key. */
        id: slug,
        title: z.string().min(1),
        questionCount: z.number().int().positive(),
      }),
    )
    .min(1),
})

/** content/<exam>/quizzes/<quiz>.json */
export const quizSchema = z.strictObject({
  /** Array position + 1 is the question's permanent number (Q1, Q2…), which
      saved exam history refers to: append, don't reorder. */
  questions: z
    .array(
      z
        .strictObject({
          id: z.string().min(1),
          topic: z.string().min(1).optional(),
          text: html,
          options: z.array(html).min(2).max(8),
          /** Indexes into `options`. Several mean "choose all of these". */
          correct: z.array(z.number().int().nonnegative()).min(1),
          explanation: html.optional(),
        })
        .refine((q) => q.correct.every((i) => i < q.options.length), 'correct trỏ ra ngoài options')
        .refine((q) => new Set(q.correct).size === q.correct.length, 'correct bị lặp'),
    )
    .min(1)
    .refine((qs) => new Set(qs.map((q) => q.id)).size === qs.length, 'id câu hỏi bị trùng'),
})

export type ExamFile = z.infer<typeof examSchema>
export type ExamColor = ExamFile['color']
export type QuizMeta = ExamFile['quizzes'][number]
export type Quiz = z.infer<typeof quizSchema>
export type Question = Quiz['questions'][number]

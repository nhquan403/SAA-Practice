import { z } from 'zod'
import type { Question } from '../../src/content/schema.ts'
import { cleanHtml } from './html.ts'

// The part of a Udemy practice-test export the app uses.
const udemyQuizSchema = z.object({
  questions: z.array(
    z.object({
      id: z.union([z.number(), z.string()]),
      section: z.string().nullish(),
      correct_response: z.array(z.string().regex(/^[a-z]$/i)).min(1),
      prompt: z.object({
        question: z.string(),
        answers: z.array(z.string()),
        explanation: z.string().nullish(),
        feedbacks: z.array(z.string()).nullish(),
      }),
    }),
  ),
})

/** Reads the export itself, or a saved quiz page that embeds it as `const quizData = {…}`. */
export function parseUdemyExport(text: string): Question[] {
  const embedded = text.match(/const quizData = (\{.*\});?\s*$/m)
  return udemyQuizSchema.parse(JSON.parse(embedded?.[1] ?? text)).questions.map(toQuestion)
}

function toQuestion({ id, section, correct_response, prompt }: z.infer<typeof udemyQuizSchema>['questions'][number]): Question {
  const explanation = cleanHtml(prompt.explanation || feedbackList(prompt.answers, prompt.feedbacks ?? []))
  return {
    id: String(id),
    ...(section?.trim() && { topic: section.trim() }),
    text: cleanHtml(prompt.question),
    options: prompt.answers.map((answer) => unwrapParagraph(cleanHtml(answer))),
    correct: correct_response.map((letter) => letter.toLowerCase().charCodeAt(0) - 97),
    ...(explanation && { explanation }),
  }
}

// Some exports explain each option separately. Options are shuffled on screen,
// so quote each one instead of naming it by letter.
function feedbackList(answers: string[], feedbacks: string[]): string {
  return feedbacks
    .map((feedback, i) => (feedback.trim() ? `<p><strong>${unwrapParagraph(answers[i] ?? '')}</strong></p>${feedback}` : ''))
    .join('')
}

/** "<p>x</p>" → "x": options sit inside a label, where a paragraph is not allowed. */
function unwrapParagraph(html: string): string {
  const inner = html.trim().match(/^<p>([\s\S]*)<\/p>$/)?.[1]
  return inner !== undefined && !inner.includes('<p') ? inner.trim() : html
}

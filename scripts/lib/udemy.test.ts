import { expect, it } from 'vitest'
import { parseUdemyExport } from './udemy.ts'

const data = {
  questions: [
    {
      id: 7,
      section: 'Storage',
      correct_response: ['a', 'c'],
      prompt: {
        question: '<p onclick="x()">Which?</p><script>alert(1)</script>',
        answers: ['<p>S3</p>', 'EFS', '<p>EBS</p>'],
        explanation: '',
        feedbacks: ['<p>Right</p>', '', ''],
      },
    },
  ],
}

it('reads an export, strips unsafe HTML and falls back to per-option feedback', () => {
  expect(parseUdemyExport(JSON.stringify(data))).toEqual([
    {
      id: '7',
      topic: 'Storage',
      text: '<p>Which?</p>',
      options: ['S3', 'EFS', 'EBS'],
      correct: [0, 2],
      explanation: '<p><strong>S3</strong></p><p>Right</p>',
    },
  ])
})

it('finds the export inside a saved quiz page', () => {
  const page = `<script>\n  const quizData = ${JSON.stringify(data)};\n  let x = {}\n</script>`
  expect(parseUdemyExport(page)).toHaveLength(1)
})

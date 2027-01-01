import { describe, expect, it } from 'vitest'
import type { Question, Quiz } from '../../content/schema.ts'
import { upgradeLegacyState } from './legacySession.ts'
import { nextStep } from './nextStep.ts'
import { createSession, fitsQuiz, isSettled, resultOf, type Session, type SessionAction, sessionReducer, tally } from './session.ts'

const single: Question = { id: 'a', text: 'A?', options: ['1', '2', '3'], correct: [1] }
const multi: Question = { id: 'b', text: 'B?', options: ['1', '2', '3', '4'], correct: [0, 3] }
const quiz: Quiz = { questions: [single, multi] }

const ordered: Session = { ...createSession(quiz), questionOrder: ['a', 'b'], currentId: 'a' }
const run = (session: Session, ...actions: SessionAction[]) => actions.reduce(sessionReducer, session)
const pick = (question: Question, option: number): SessionAction => ({ type: 'pick', question, option })

describe('practice', () => {
  it('replaces the pick of a single-answer question and toggles picks of a multi-answer one', () => {
    const s = run(ordered, pick(single, 0), pick(single, 2), pick(multi, 0), pick(multi, 1), pick(multi, 0))
    expect(s.picks).toEqual({ a: [2], b: [1] })
  })

  it('needs every correct option, in any order, and no other', () => {
    const partly = run(ordered, pick(multi, 3), { type: 'check', id: 'b' })
    expect(resultOf(partly, multi)).toBe('wrong')
    expect(resultOf(run(partly, pick(multi, 0), { type: 'check', id: 'b' }), multi)).toBe('correct')
  })

  it('keeps the old grade until a changed answer is checked again', () => {
    const changed = run(ordered, pick(single, 0), { type: 'check', id: 'a' }, pick(single, 1))
    expect(resultOf(changed, single)).toBe('wrong')
    expect(isSettled(changed, 'a')).toBe(false)
    expect(nextStep(changed)).toEqual({ type: 'check', enabled: true })
  })

  it('does not grade a blank question', () => {
    expect(run(ordered, { type: 'check', id: 'a' })).toBe(ordered)
    expect(nextStep(ordered)).toEqual({ type: 'check', enabled: false })
  })

  it('offers the next question once graded, and another quiz at the end', () => {
    const s = run(ordered, pick(single, 1), { type: 'check', id: 'a' })
    expect(nextStep(s)).toEqual({ type: 'next', id: 'b' })
    const end = run(s, { type: 'goTo', id: 'b' }, pick(multi, 0), { type: 'check', id: 'b' })
    expect(nextStep(end)).toEqual({ type: 'home' })
    const skipped = run(ordered, { type: 'goTo', id: 'b' }, pick(multi, 0), { type: 'check', id: 'b' })
    expect(nextStep(skipped)).toEqual({ type: 'firstBlank', id: 'a' })
  })
})

describe('exam', () => {
  const exam = run(ordered, pick(single, 0), { type: 'setMode', mode: 'exam' })

  it('starts empty and grades nothing before submission', () => {
    expect(exam.picks).toEqual({})
    expect(run(exam, pick(single, 1), { type: 'check', id: 'a' }).graded).toEqual({})
  })

  it('leads to blank questions before it can be submitted', () => {
    const last = run(exam, { type: 'goTo', id: 'b' }, pick(multi, 0))
    expect(nextStep(last)).toEqual({ type: 'firstBlank', id: 'a' })
    expect(nextStep(run(last, pick(single, 1)))).toEqual({ type: 'submit' })
  })

  it('grades everything and locks the answers on submission', () => {
    const done = run(exam, pick(single, 1), pick(multi, 0), { type: 'submit' })
    expect([resultOf(done, single), resultOf(done, multi)]).toEqual(['correct', 'wrong'])
    expect(tally(done, quiz)).toEqual({ answered: 2, correct: 1, wrong: [2] })
    expect(nextStep(run(done, { type: 'goTo', id: 'b' }))).toEqual({ type: 'results' })
    expect(run(done, pick(single, 0))).toBe(done)
  })
})

describe('saved sessions', () => {
  it('fit only the questions and options they were made for', () => {
    expect(fitsQuiz(ordered, quiz)).toBe(true)
    expect(fitsQuiz(ordered, { questions: [single] })).toBe(false)
    expect(fitsQuiz(ordered, { questions: [single, { ...multi, options: ['1', '2'] }] })).toBe(false)
  })

  it('carry over from the old page format, which stored display positions', () => {
    const upgraded = upgradeLegacyState(
      {
        order: ['b', 'a'],
        answers: { a: [2, 1, 0], b: [3, 2, 1, 0] },
        selected: { a: ['1'], b: ['0', '3'] },
        graded: ['a'],
        exam: false,
        examSubmitted: false,
      },
      { id: 'a' },
    )
    expect(fitsQuiz(upgraded, quiz)).toBe(true)
    expect(upgraded.picks).toEqual({ a: [1], b: [3, 0] })
    expect(upgraded.currentId).toBe('a')
    expect([resultOf(upgraded, single), resultOf(upgraded, multi)]).toEqual(['correct', undefined])
  })
})

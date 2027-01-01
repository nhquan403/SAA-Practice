import { quizKey } from '../../content/catalog.ts'
import type { Quiz } from '../../content/schema.ts'
import { readStored, writeStored } from '../../lib/storage.ts'
import { type LegacyState, legacyCurrentKey, legacyKey, parseLegacyState, upgradeLegacyState } from './legacySession.ts'
import { createSession, fitsQuiz, type Session } from './session.ts'

const storageKey = (examId: string, quizId: string) => `practice:session:${quizKey(examId, quizId)}`

interface StoredSession extends Session {
  updatedAt: number
}

function isStoredSession(value: unknown): value is StoredSession {
  return typeof value === 'object' && value !== null && 'version' in value && value.version === 1
}

function readLegacy(examId: string, quizId: string): LegacyState | undefined {
  return parseLegacyState(readStored(legacyKey(examId, quizId)))
}

/** The saved session if it still fits the quiz, otherwise a new one. */
export function openSession(examId: string, quizId: string, quiz: Quiz): Session {
  const stored = readStored(storageKey(examId, quizId))
  const legacy = stored === undefined ? readLegacy(examId, quizId) : undefined
  const saved = isStoredSession(stored)
    ? stored
    : legacy && upgradeLegacyState(legacy, readStored(legacyCurrentKey(examId, quizId)))
  return saved && fitsQuiz(saved, quiz) ? saved : createSession(quiz)
}

export function saveSession(examId: string, quizId: string, session: Session): void {
  const stored: StoredSession = { ...session, updatedAt: Date.now() }
  writeStored(storageKey(examId, quizId), stored)
}

export interface Progress {
  answered: number
  /** When the quiz was last open; 0 when unknown. */
  updatedAt: number
}

/** How far a quiz is, without loading its questions. */
export function readProgress(examId: string, quizId: string): Progress {
  const stored = readStored(storageKey(examId, quizId))
  const countAnswered = (picks: Record<string, unknown[]>) => Object.values(picks).filter((p) => p.length > 0).length
  if (isStoredSession(stored)) return { answered: countAnswered(stored.picks), updatedAt: stored.updatedAt }
  return { answered: countAnswered(readLegacy(examId, quizId)?.selected ?? {}), updatedAt: 0 }
}

// History of submitted exams, kept in IndexedDB.

export interface Attempt {
  /** quizKey() of the quiz taken. */
  quizId: string
  timestamp: number
  correctCount: number
  wrongCount: number
  totalQuestions: number
  /** Permanent numbers of the questions answered wrong. */
  wrongRefNums: number[]
}

// The name predates other exams; renaming it would orphan existing history.
const DB_NAME = 'saa-practice-history'
const DB_VERSION = 2
const STORE = 'attempts'

let connection: Promise<IDBDatabase> | undefined

function openDb(): Promise<IDBDatabase> {
  connection ??= new Promise<IDBDatabase>((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION)
    request.onupgradeneeded = ({ oldVersion }) => {
      if (oldVersion < 1) {
        const store = request.result.createObjectStore(STORE, { keyPath: 'id', autoIncrement: true })
        store.createIndex('by_quiz', 'quizId')
      } else if (oldVersion < 2 && request.transaction) {
        nameQuizzes(request.transaction.objectStore(STORE))
      }
    }
    request.onsuccess = () => {
      // Let a newer version of the app in another tab upgrade the database.
      request.result.onversionchange = () => {
        request.result.close()
        connection = undefined
      }
      resolve(request.result)
    }
    request.onerror = () => reject(request.error ?? new Error('Không mở được lịch sử thi'))
    request.onblocked = () => reject(new Error('Lịch sử thi đang mở ở một tab khác'))
  }).catch((error: unknown) => {
    connection = undefined
    throw error
  })
  return connection
}

/** Version 1 held only AWS SAA quizzes, identified by number. */
function nameQuizzes(store: IDBObjectStore): void {
  store.openCursor().onsuccess = (event) => {
    const cursor = (event.target as IDBRequest<IDBCursorWithValue | null>).result
    if (!cursor) return
    if (typeof cursor.value.quizId === 'number') {
      cursor.update({ ...cursor.value, quizId: `saa/quiz-${cursor.value.quizId}` })
    }
    cursor.continue()
  }
}

export async function addAttempt(attempt: Attempt): Promise<void> {
  const db = await openDb()
  await new Promise<void>((resolve, reject) => {
    const transaction = db.transaction(STORE, 'readwrite')
    transaction.objectStore(STORE).add(attempt)
    transaction.oncomplete = () => resolve()
    transaction.onerror = () => reject(transaction.error)
    transaction.onabort = () => reject(transaction.error)
  })
}

/** Attempts at one quiz, newest first. */
export async function listAttempts(quizId: string): Promise<Attempt[]> {
  const db = await openDb()
  return new Promise((resolve, reject) => {
    const request: IDBRequest<Attempt[]> = db.transaction(STORE).objectStore(STORE).index('by_quiz').getAll(quizId)
    request.onsuccess = () => resolve(request.result.sort((a, b) => b.timestamp - a.timestamp))
    request.onerror = () => reject(request.error)
  })
}

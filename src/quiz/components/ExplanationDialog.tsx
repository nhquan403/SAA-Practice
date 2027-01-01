import { useEffect, useRef } from 'react'
import type { Question } from '../../content/schema.ts'
import { Html } from '../../ui/Html.tsx'
import { Icon } from '../../ui/Icon.tsx'
import styles from './ExplanationDialog.module.css'

/** Open while there is a question to explain. */
export function ExplanationDialog({ question, onClose }: { question: Question | undefined; onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null)

  useEffect(() => {
    if (question) ref.current?.showModal()
    else ref.current?.close()
  }, [question])

  return (
    <dialog
      ref={ref}
      className={styles.dialog}
      aria-labelledby="explanation-title"
      onClose={onClose}
      // The panel covers the dialog element, so a click on the element itself is
      // one on the backdrop.
      onClick={(event) => event.target === event.currentTarget && onClose()}
    >
      <div className={styles.panel}>
        <header>
          <h2 id="explanation-title">Giải thích</h2>
          <button type="button" aria-label="Đóng" onClick={onClose}>
            <Icon name="x" />
          </button>
        </header>
        {question?.explanation && <Html className={styles.text} html={question.explanation} />}
      </div>
    </dialog>
  )
}

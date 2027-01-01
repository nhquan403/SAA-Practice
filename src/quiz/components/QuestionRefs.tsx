import styles from './QuestionRefs.module.css'

/** Buttons (Q3, Q17…) that open questions by their permanent number. */
export function QuestionRefs({ numbers, onOpen }: { numbers: number[]; onOpen: (number: number) => void }) {
  return (
    <ul className={styles.refs}>
      {numbers.map((number) => (
        <li key={number}>
          <button type="button" onClick={() => onOpen(number)}>
            Q{number}
          </button>
        </li>
      ))}
    </ul>
  )
}

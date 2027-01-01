import type { Exam } from '../content/catalog.ts'
import type { ReferenceBlock } from '../content/schema.ts'
import { Html } from '../ui/Html.tsx'
import styles from './ReferenceBlockView.module.css'
import { parseSource } from './sources.ts'

interface Props {
  exam: Exam
  block: ReferenceBlock
  /** Show collapsible blocks open, as when they hold search results. */
  expanded: boolean
}

export function ReferenceBlockView({ exam, block, expanded }: Props) {
  switch (block.type) {
    case 'concepts':
      return (
        <table className={styles.concepts}>
          <thead>
            <tr>
              {block.columns.map((column) => (
                <th key={column}>{column}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {block.rows.map((row) => (
              <tr key={row.concept}>
                <Html as="td" html={row.concept} />
                <Html as="td" html={row.detail} />
                <td>
                  <Sources exam={exam} sources={row.sources} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )
    case 'traps':
      return (
        <ul className={styles.traps}>
          {block.items.map((trap) => (
            <li key={trap.title}>
              <h3>
                <Html as="span" html={trap.title} />
              </h3>
              <Html html={trap.detail} />
              <Sources exam={exam} sources={trap.sources} />
            </li>
          ))}
        </ul>
      )
    case 'facts':
      return (
        <div className={styles.block}>
          <h3>{block.title}</h3>
          <dl className={styles.facts}>
            {block.rows.map(([term, meaning]) => (
              <div key={term}>
                <dt>
                  <Html as="span" html={term} />
                </dt>
                <dd>
                  <Html as="span" html={meaning} />
                </dd>
              </div>
            ))}
          </dl>
        </div>
      )
    case 'tips':
      return (
        <div className={styles.block}>
          <h3>{block.title}</h3>
          <ol className={styles.tips}>
            {block.items.map((tip) => (
              <Html key={tip} as="li" html={tip} />
            ))}
          </ol>
        </div>
      )
    case 'glossary':
      return (
        <details key={String(expanded)} className={styles.glossary} open={expanded}>
          <summary>
            {block.title} <span>({block.items.length} mục)</span>
          </summary>
          <dl className={styles.facts}>
            {block.items.map((item) => (
              <div key={item.term}>
                <dt>
                  <Html as="span" html={item.term} />
                </dt>
                <dd>
                  <Html as="span" html={item.name} /> {item.meaning && <Html as="span" html={item.meaning} />}
                </dd>
              </div>
            ))}
          </dl>
        </details>
      )
  }
}

function Sources({ exam, sources }: { exam: Exam; sources: string[] }) {
  return (
    <span className={styles.sources}>
      {sources
        .flatMap((source) => parseSource(exam, source))
        .map(({ label, href }) => (href ? <a key={label} href={href}>{label}</a> : <span key={label}>{label}</span>))}
    </span>
  )
}

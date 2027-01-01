import { use, useDeferredValue, useEffect, useMemo, useState } from 'react'
import { examTransition, referenceHref } from '../app/router.ts'
import { type Exam, loadReference } from '../content/catalog.ts'
import type { Reference, ReferenceSection } from '../content/schema.ts'
import { useKeptScroll } from '../lib/useKeptScroll.ts'
import { Html } from '../ui/Html.tsx'
import { ScrollToEnd } from '../ui/ScrollToEnd.tsx'
import { TopBar } from '../ui/TopBar.tsx'
import { filterReference } from './filterReference.ts'
import { ReferenceBlockView } from './ReferenceBlockView.tsx'
import styles from './ReferencePage.module.css'

const headingId = (section: ReferenceSection) => `section-${section.id}`

export function ReferencePage({ exam }: { exam: Exam }) {
  const reference = use(loadReference(exam.id))
  useKeptScroll(referenceHref(exam.id))
  const [query, setQuery] = useState('')
  // Typing stays quick while the long page catches up.
  const searched = useDeferredValue(query.trim())
  const { sections, count } = useMemo(() => filterReference(reference.sections, searched), [reference, searched])
  const currentId = useVisibleSection(sections)
  const numbers = useMemo(() => topicNumbers(reference), [reference])

  const open = (id: string) => document.getElementById(`section-${id}`)?.scrollIntoView()

  return (
    <div className={styles.page}>
      <title>{`${reference.title} · ${exam.label}`}</title>
      <header className={styles.header} style={examTransition(exam.id)}>
        <TopBar exam={exam} current={referenceHref(exam.id)} />
      </header>

      <div className={styles.tools}>
        <input
          type="search"
          placeholder="Tìm dịch vụ, từ khóa"
          aria-label="Tìm trong tài liệu"
          value={query}
          onChange={(event) => {
            setQuery(event.target.value)
            window.scrollTo({ top: 0, behavior: 'instant' })
          }}
        />
        <select aria-label="Tới mục" value={currentId ?? ''} onChange={(event) => open(event.target.value)}>
          {sections.map((section) => (
            <option key={section.id} value={section.id}>
              {section.navTitle ?? section.title}
            </option>
          ))}
        </select>
        <nav aria-label="Mục lục">
          {sections.map((section) => (
            <button
              key={section.id}
              type="button"
              aria-current={section.id === currentId || undefined}
              onClick={() => open(section.id)}
            >
              <span>{numbers.get(section.id)}</span>
              {section.navTitle ?? section.title}
            </button>
          ))}
        </nav>
      </div>

      <main className={styles.main}>
        {searched ? (
          <p role="status">
            {count} kết quả cho “{searched}”
          </p>
        ) : (
          <div className={styles.intro}>
            <div className={styles.field} />
            <p>{exam.name}</p>
            <h1>{reference.title}</h1>
            <Html as="p" html={reference.intro} />
            <ul className={styles.stats}>
              {statistics(reference, exam).map(([label, value]) => (
                <li key={label}>
                  <strong>{value}</strong> {label}
                </li>
              ))}
            </ul>
            {reference.howTo && <Html className={styles.howTo} html={reference.howTo} />}
          </div>
        )}
        {sections.map((section) => (
          <section key={section.id} id={headingId(section)}>
            <h2>
              {numbers.has(section.id) && <span>{numbers.get(section.id)}</span>}
              {section.title}
            </h2>
            {section.description && <Html as="p" className={styles.description} html={section.description} />}
            {section.blocks.map((block, i) => (
              <ReferenceBlockView key={i} exam={exam} block={block} expanded={searched !== ''} />
            ))}
          </section>
        ))}
        {!searched && reference.footer && <Html as="p" className={styles.footer} html={reference.footer} />}
      </main>
      <ScrollToEnd />
    </div>
  )
}

const isTopic = (section: ReferenceSection) => section.blocks.some((block) => block.type === 'concepts')

/** Topics are numbered 01, 02…; traps, tips and the glossary are not. */
function topicNumbers({ sections }: Reference): Map<string, string> {
  return new Map(sections.filter(isTopic).map(({ id }, i) => [id, String(i + 1).padStart(2, '0')]))
}

function statistics({ sections }: Reference, exam: Exam): [label: string, value: number][] {
  const blocks = sections.flatMap((section) => section.blocks)
  const sum = (sizes: number[]) => sizes.reduce((total, size) => total + size, 0)
  const all: [string, number][] = [
    ['chủ đề', sections.filter(isTopic).length],
    ['khái niệm', sum(blocks.map((block) => (block.type === 'concepts' ? block.rows.length : 0)))],
    ['kiến thức bẫy', sum(blocks.map((block) => (block.type === 'traps' ? block.items.length : 0)))],
    ['đề nguồn', exam.quizzes.length],
  ]
  return all.filter(([, value]) => value > 0)
}

/** The id of the section at the top of the screen. */
function useVisibleSection(sections: ReferenceSection[]): string | undefined {
  const [id, setId] = useState<string>()

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        const seen = entries.find((entry) => entry.isIntersecting)
        if (seen) setId(seen.target.id.replace(/^section-/, ''))
      },
      { rootMargin: '-25% 0px -74% 0px' },
    )
    for (const section of sections) {
      const element = document.getElementById(headingId(section))
      if (element) observer.observe(element)
    }
    return () => observer.disconnect()
  }, [sections])

  return sections.some((section) => section.id === id) ? id : sections[0]?.id
}

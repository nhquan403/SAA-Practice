import { type ReactNode, useId, useState } from 'react'
import styles from './Disclosure.module.css'
import { Icon, type IconName } from './Icon.tsx'

/** A titled panel, closed at first. Its content is only created once opened. */
export function Disclosure({ icon, title, children }: { icon: IconName; title: string; children: ReactNode }) {
  const [open, setOpen] = useState(false)
  const id = useId()
  return (
    <section>
      <h2 className={styles.heading}>
        <button type="button" aria-expanded={open} aria-controls={id} onClick={() => setOpen(!open)}>
          <Icon name={icon} />
          <span>{title}</span>
          <Icon name="chevron" />
        </button>
      </h2>
      <div id={id} className={styles.content} hidden={!open}>
        {open && children}
      </div>
    </section>
  )
}

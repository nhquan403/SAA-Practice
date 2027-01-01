import { useEffect, useState } from 'react'
import { Icon } from './Icon.tsx'
import styles from './ScrollToEnd.module.css'

/** A floating button that jumps to the end of a long page. It shows once the
    reader has scrolled and goes away near the end. */
export function ScrollToEnd() {
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    const update = () => {
      const left = document.documentElement.scrollHeight - window.innerHeight - window.scrollY
      setVisible(window.scrollY > 300 && left > 80)
    }
    window.addEventListener('scroll', update, { passive: true })
    return () => window.removeEventListener('scroll', update)
  }, [])

  if (!visible) return null
  return (
    <button
      type="button"
      className={styles.button}
      aria-label="Xuống cuối trang"
      title="Xuống cuối trang"
      onClick={() => window.scrollTo({ top: document.documentElement.scrollHeight, behavior: 'instant' })}
    >
      <Icon name="down" />
    </button>
  )
}

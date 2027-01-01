import { useTheme } from '../app/theme.ts'
import { Icon } from './Icon.tsx'
import styles from './ThemeButton.module.css'

export function ThemeButton() {
  const [theme, toggle] = useTheme()
  const label = theme === 'dark' ? 'Chuyển sang nền sáng' : 'Chuyển sang nền tối'
  return (
    <button type="button" className={styles.button} aria-label={label} title={label} onClick={toggle}>
      <Icon name={theme === 'dark' ? 'sun' : 'moon'} />
    </button>
  )
}

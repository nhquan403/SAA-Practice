import styles from './Html.module.css'

interface Props {
  /** A fragment from content/. `npm run validate` rejects any that holds tags or
      attributes outside the allowlist in scripts/lib/html.ts. */
  html: string
  as?: 'div' | 'span' | 'p' | 'li' | 'td'
  className?: string
}

export function Html({ html, as: Tag = 'div', className }: Props) {
  return <Tag className={`${styles.html} ${className ?? ''}`} dangerouslySetInnerHTML={{ __html: html }} />
}

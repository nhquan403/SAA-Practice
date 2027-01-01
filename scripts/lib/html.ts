import sanitizeHtml from 'sanitize-html'

// The app inserts content fragments as HTML, so this allowlist is what keeps
// scripts, styles and event handlers out of the page.
const OPTIONS: sanitizeHtml.IOptions = {
  allowedTags: [
    'p', 'br', 'strong', 'b', 'em', 'i', 'u', 'code', 'pre', 'span',
    'ul', 'ol', 'li', 'h3', 'h4', 'a', 'img',
    'div', 'table', 'thead', 'tbody', 'tr', 'th', 'td',
  ],
  allowedAttributes: { a: ['href', 'target', 'rel'], img: ['src', 'alt', 'loading'] },
  // The few class names the app styles inside fragments (src/ui/Html.module.css).
  allowedClasses: { span: ['ref'], li: ['key'], div: ['table-scroll'] },
  allowedSchemes: ['https', 'http', 'mailto'],
  transformTags: {
    a: sanitizeHtml.simpleTransform('a', { target: '_blank', rel: 'noopener noreferrer' }),
    img: (tagName, { src = '', alt = '' }) => ({ tagName, attribs: { src, alt, loading: 'lazy' } }),
  },
}

/** Returns the fragment with everything outside the allowlist removed. */
export function cleanHtml(fragment: string): string {
  return sanitizeHtml(fragment, OPTIONS).trim()
}

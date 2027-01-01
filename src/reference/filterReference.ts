import type { ReferenceBlock, ReferenceSection } from '../content/schema.ts'
import { searchText } from '../lib/text.ts'

/** Keeps the entries whose text contains the query, and drops what ends up empty. */
export function filterReference(sections: ReferenceSection[], query: string): { sections: ReferenceSection[]; count: number } {
  const needle = query.trim().toLowerCase()
  const matches = (entry: string | object) =>
    searchText(typeof entry === 'string' ? entry : Object.values(entry).flat().join(' ')).includes(needle)
  let count = 0

  const filterBlock = (block: ReferenceBlock): ReferenceBlock[] => {
    const filtered = 'rows' in block ? { ...block, rows: block.rows.filter(matches) } : { ...block, items: block.items.filter(matches) }
    const size = 'rows' in filtered ? filtered.rows.length : filtered.items.length
    count += size
    // Filtering keeps every entry's shape, which TypeScript loses across the union.
    return size > 0 ? [filtered as ReferenceBlock] : []
  }

  const kept = sections.flatMap((section) => {
    const blocks = section.blocks.flatMap(filterBlock)
    return blocks.length > 0 ? [{ ...section, blocks }] : []
  })
  return { sections: kept, count }
}

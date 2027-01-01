import { expect, it } from 'vitest'
import type { ReferenceSection } from '../content/schema.ts'
import { filterReference } from './filterReference.ts'

const sections: ReferenceSection[] = [
  {
    id: 's1',
    title: 'Lưu trữ',
    blocks: [
      {
        type: 'concepts',
        columns: ['a', 'b', 'c'],
        rows: [
          { concept: 'EBS', detail: 'Khối <b>gp2</b>', sources: ['1·Q2'] },
          { concept: 'R&amp;D', detail: 'x', sources: [] },
        ],
      },
      { type: 'facts', title: 'Số', rows: [['35 ngày', 'RDS']] },
    ],
  },
  { id: 's2', title: 'Mẹo', blocks: [{ type: 'tips', title: 'Mẹo', items: ['Đọc câu hỏi trước'] }] },
]

it('matches text across every kind of entry, ignoring markup and case', () => {
  for (const query of ['khối gp2', 'R&D', '35 NGÀY', 'câu hỏi']) expect(filterReference(sections, query).count).toBe(1)
  expect(filterReference(sections, 'strong').count).toBe(0)
})

it('drops sections left with nothing', () => {
  expect(filterReference(sections, 'rds').sections.map((s) => s.id)).toEqual(['s1'])
})

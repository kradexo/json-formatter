import { describe, expect, it } from 'vitest'
import { EXAMPLE_TEMPLATE, fromTemplate, likeExample } from './fake'
import { SAMPLE } from './sample'

describe('likeExample', () => {
  it('copies the shape and types of the example', () => {
    const rows = likeExample(SAMPLE.trips, 50, 7) as Record<string, unknown>[]
    expect(rows).toHaveLength(50)
    for (const row of rows) {
      expect(Object.keys(row)).toEqual(['id', 'fare', 'status', 'distanceKm'])
      expect(row.id).toMatch(/^T-\d+$/)
      expect(typeof row.fare).toBe('number')
      expect(typeof row.distanceKm).toBe('number')
    }
    // ids continue the example's numbering
    expect(rows.slice(0, 3).map((r) => r.id)).toEqual(['T-901', 'T-902', 'T-903'])
  })

  it('fills strings that look like emails, dates and names', () => {
    const [row] = likeExample({ userEmail: 'a@b.com', createdAt: '2024-01-01T10:00:00Z', name: 'Ravi Kumar' }, 1, 3) as Record<string, string>[]
    expect(row.userEmail).toMatch(/^[\w.]+@[\w.]+$/)
    expect(row.createdAt).toMatch(/^\d{4}-\d{2}-\d{2}T/)
    expect(row.name).toMatch(/^[A-Z][a-z]+ [A-Z][a-z]+$/)
  })

  it('is repeatable for the same seed and different for another', () => {
    expect(likeExample(SAMPLE, 3, 1)).toEqual(likeExample(SAMPLE, 3, 1))
    expect(likeExample(SAMPLE, 3, 1)).not.toEqual(likeExample(SAMPLE, 3, 2))
  })
})

describe('fromTemplate', () => {
  it('turns kind names into values', () => {
    const { data, unknown } = fromTemplate(JSON.parse(EXAMPLE_TEMPLATE), 100, 5)
    expect(unknown).toEqual([])
    expect(data).toHaveLength(100)
    const rows = data as Record<string, unknown>[]
    expect(rows[0].id).toBe(1)
    expect(rows[99].id).toBe(100)
    for (const r of rows) {
      expect(r.email).toMatch(/@/)
      expect(r.age).toBeGreaterThanOrEqual(18)
      expect(r.age).toBeLessThanOrEqual(60)
      expect(['admin', 'editor', 'viewer']).toContain(r.role)
      expect(typeof r.active).toBe('boolean')
      expect(Array.isArray(r.tags)).toBe(true)
    }
  })

  it('keeps fixed values and reports words it does not know', () => {
    const { data, unknown } = fromTemplate({ v: 2, kind: 'pokemon' }, 1)
    expect(data).toEqual([{ v: 2, kind: 'pokemon' }])
    expect(unknown).toEqual(['pokemon'])
  })
})

describe('one person per record', () => {
  it('builds the email from the name in the same record', () => {
    const { data } = fromTemplate({ name: 'name', email: 'email' }, 20, 3)
    for (const r of data as { name: string; email: string }[]) {
      const [first, last] = r.name.toLowerCase().split(' ')
      expect(r.email.startsWith(`${first}.${last}@`)).toBe(true)
    }
  })
})

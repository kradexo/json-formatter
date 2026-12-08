import { JSONPath } from 'jsonpath-plus'
import { describe, expect, it } from 'vitest'
import { suggestQueries } from './querySuggest'
import { SAMPLE } from './sample'

const run = (path: string, json: unknown) => JSONPath({ path, json: json as object, eval: 'safe' }) as unknown[]

describe('suggestQueries', () => {
  it('builds five queries from the trip sample, each with results', () => {
    const s = suggestQueries(SAMPLE)
    expect(s).toHaveLength(5)
    expect(s.map((q) => q.path)).toEqual([
      '$.trips[*]',
      '$.trips[*].id',
      '$.trips[?(@.fare > 250)]',
      '$.trips[?(@.status == "completed")].id',
      '$.trips[0]',
    ])
    expect(s[2].label).toBe('trips with fare above 250')
    expect(s[3].label).toBe('id values where status is completed')
    for (const q of s) expect(run(q.path, SAMPLE).length).toBeGreaterThan(0)
  })

  it('adapts to different data', () => {
    const shop = {
      store: 'Pune',
      products: [
        { sku: 'A1', name: 'Pen', price: 10, category: 'stationery' },
        { sku: 'B2', name: 'Lamp', price: 900, category: 'home' },
        { sku: 'C3', name: 'Ink', price: 40, category: 'stationery' },
        { sku: 'D4', name: 'Rug', price: 2500, category: 'home' },
      ],
    }
    const s = suggestQueries(shop)
    expect(s.map((q) => q.path)).toEqual([
      '$.products[*]',
      '$.products[*].name',
      '$.products[?(@.price > 900)]',
      '$.products[?(@.category == "stationery")].name',
      '$.products[0]',
    ])
    for (const q of s) expect(run(q.path, shop).length).toBeGreaterThan(0)
  })

  it('works on a top-level array', () => {
    const s = suggestQueries([{ userId: 1, age: 20 }, { userId: 2, age: 40 }])
    expect(s[0]).toEqual({ path: '$[*]', label: 'all 2 items' })
    expect(s[1].path).toBe('$[*].userId')
  })

  it('quotes keys that are not plain names', () => {
    const s = suggestQueries({ 'line items': [{ 'unit price': 5 }, { 'unit price': 9 }] })
    expect(s[0].path).toBe("$['line items'][*]")
    expect(s.some((q) => q.path.includes("@['unit price']"))).toBe(true)
    for (const q of s) expect(() => run(q.path, {})).not.toThrow()
  })

  it('falls back to general queries when there are no records', () => {
    const s = suggestQueries({ a: 1, b: { c: 2 } })
    expect(s.map((q) => q.path)).toEqual(['$.b', '$.*', '$..*', '$..[0]'])
  })

  it('never suggests more than five or repeats a query', () => {
    const s = suggestQueries({ x: { y: 1 }, z: { w: 2 }, v: [1], u: { t: 3 }, s: { r: 4 }, q: { p: 5 } })
    expect(s).toHaveLength(5)
    expect(new Set(s.map((q) => q.path)).size).toBe(5)
  })
})

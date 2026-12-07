import { describe, expect, it } from 'vitest'
import { diffJson } from './diff'

describe('diffJson', () => {
  it('returns nothing for equal documents, ignoring key order', () => {
    expect(diffJson({ a: 1, b: [1, { c: 2 }] }, { b: [1, { c: 2 }], a: 1 })).toEqual([])
  })

  it('finds added, removed and changed keys with paths', () => {
    expect(diffJson({ a: 1, b: 2, n: { x: 1 } }, { a: 1, c: 3, n: { x: 2 } })).toEqual([
      { kind: 'removed', path: '$.b', before: 2 },
      { kind: 'changed', path: '$.n.x', before: 1, after: 2 },
      { kind: 'added', path: '$.c', after: 3 },
    ])
  })

  it('compares arrays by index', () => {
    expect(diffJson([1, 2], [1, 3, 4])).toEqual([
      { kind: 'changed', path: '$[1]', before: 2, after: 3 },
      { kind: 'added', path: '$[2]', after: 4 },
    ])
  })

  it('treats a type change as one change', () => {
    expect(diffJson({ a: [1] }, { a: { 0: 1 } })).toEqual([
      { kind: 'changed', path: '$.a', before: [1], after: { 0: 1 } },
    ])
  })

  it('quotes keys that are not plain identifiers', () => {
    expect(diffJson({ 'first name': 'a' }, { 'first name': 'b' })[0].path).toBe('$["first name"]')
  })

  it('distinguishes null from missing', () => {
    expect(diffJson({ a: null }, {})).toEqual([{ kind: 'removed', path: '$.a', before: null }])
  })
})

import { describe, expect, it } from 'vitest'
import { parseTyped, REMOVE, updateAt } from './edit'

describe('updateAt', () => {
  const doc = { a: { b: [1, 2, 3] }, c: 'x' }

  it('replaces a nested value without touching the original', () => {
    expect(updateAt(doc, ['a', 'b', 1], 20)).toEqual({ a: { b: [1, 20, 3] }, c: 'x' })
    expect(doc.a.b[1]).toBe(2)
  })

  it('removes keys and array items', () => {
    expect(updateAt(doc, ['c'], REMOVE)).toEqual({ a: { b: [1, 2, 3] } })
    expect(updateAt(doc, ['a', 'b', 0], REMOVE)).toEqual({ a: { b: [2, 3] }, c: 'x' })
  })
})

describe('parseTyped', () => {
  it('reads JSON and falls back to a string', () => {
    expect(parseTyped('42')).toBe(42)
    expect(parseTyped('"42"')).toBe('42')
    expect(parseTyped('null')).toBe(null)
    expect(parseTyped('hello world')).toBe('hello world')
  })
})

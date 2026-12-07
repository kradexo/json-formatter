import { describe, expect, it } from 'vitest'
import { lineColAt, parseJson } from './validate'

describe('parseJson', () => {
  it('treats blank input as empty', () => {
    expect(parseJson('')).toEqual({ kind: 'empty' })
    expect(parseJson('  \n\t')).toEqual({ kind: 'empty' })
  })

  it('parses valid JSON of every top-level type', () => {
    expect(parseJson('{"a":1}')).toEqual({ kind: 'ok', value: { a: 1 } })
    expect(parseJson('[1,2]')).toEqual({ kind: 'ok', value: [1, 2] })
    expect(parseJson('"hi"')).toEqual({ kind: 'ok', value: 'hi' })
    expect(parseJson('null')).toEqual({ kind: 'ok', value: null })
  })

  it('reports the line and column of a trailing comma', () => {
    const r = parseJson('{\n  "a": 1,\n}')
    expect(r.kind).toBe('error')
    if (r.kind !== 'error') return
    expect(r.line).toBe(3)
    expect(r.col).toBe(1)
    expect(r.message).not.toMatch(/position/)
  })

  it('reports an error on the right line for a missing quote', () => {
    const r = parseJson('{\n  "a": 1,\n  b: 2\n}')
    expect(r.kind).toBe('error')
    if (r.kind === 'error') expect(r.line).toBe(3)
  })

  it('reports an error for truncated input', () => {
    const r = parseJson('{"a": [1, 2')
    expect(r.kind).toBe('error')
    if (r.kind === 'error') expect(r.line).toBe(1)
  })
})

describe('lineColAt', () => {
  it('converts an offset to 1-based line and column', () => {
    expect(lineColAt('ab\ncd', 0)).toEqual({ line: 1, col: 1 })
    expect(lineColAt('ab\ncd', 4)).toEqual({ line: 2, col: 2 })
  })
})

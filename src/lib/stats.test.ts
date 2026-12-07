import { describe, expect, it } from 'vitest'
import { byteSize, computeStats, formatBytes, typeLabel } from './stats'

describe('computeStats', () => {
  it('counts keys, depth, lines and sizes', () => {
    const text = '{\n  "a": { "b": [1, 2] },\n  "c": "x"\n}'
    const s = computeStats(text, JSON.parse(text))
    expect(s.type).toBe('Object')
    expect(s.keys).toBe(3)
    expect(s.depth).toBe(3)
    expect(s.lines).toBe(4)
    expect(s.bytes).toBe(text.length)
    expect(s.minifiedBytes).toBe('{"a":{"b":[1,2]},"c":"x"}'.length)
  })

  it('handles a primitive at the top level', () => {
    const s = computeStats('42', 42)
    expect(s).toMatchObject({ type: 'number', keys: 0, depth: 0, lines: 1 })
  })
})

describe('helpers', () => {
  it('counts multi-byte characters as UTF-8 bytes', () => {
    expect(byteSize('"₹"')).toBe(5)
  })

  it('formats byte sizes', () => {
    expect(formatBytes(512)).toBe('512 B')
    expect(formatBytes(2048)).toBe('2.0 KB')
    expect(formatBytes(3 * 1024 * 1024)).toBe('3.00 MB')
  })

  it('labels types', () => {
    expect(typeLabel([1, 2])).toBe('Array (2)')
    expect(typeLabel(null)).toBe('null')
    expect(typeLabel('s')).toBe('string')
  })
})

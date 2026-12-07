import { describe, expect, it } from 'vitest'
import { beautify, minify, sortDeep } from './format'

const data = { b: 1, a: { d: [3, { z: 1, y: 2 }], c: null } }

describe('beautify', () => {
  it('indents with 2 spaces by default', () => {
    expect(beautify({ a: 1 })).toBe('{\n  "a": 1\n}')
  })

  it('supports 4 spaces and tabs', () => {
    expect(beautify({ a: 1 }, 4)).toBe('{\n    "a": 1\n}')
    expect(beautify({ a: 1 }, 'tab')).toBe('{\n\t"a": 1\n}')
  })

  it('sorts keys at every level when asked, leaving array order alone', () => {
    expect(beautify(data, 2, true)).toBe(
      JSON.stringify({ a: { c: null, d: [3, { y: 2, z: 1 }] }, b: 1 }, null, 2),
    )
  })
})

describe('minify', () => {
  it('removes all whitespace', () => {
    expect(minify({ a: [1, 2], b: 'x y' })).toBe('{"a":[1,2],"b":"x y"}')
  })

  it('can sort keys', () => {
    expect(minify({ b: 1, a: 2 }, true)).toBe('{"a":2,"b":1}')
  })
})

describe('sortDeep', () => {
  it('does not change primitives or the input object', () => {
    expect(sortDeep(5)).toBe(5)
    expect(sortDeep(null)).toBe(null)
    const input = { b: 1, a: 2 }
    sortDeep(input)
    expect(Object.keys(input)).toEqual(['b', 'a'])
  })
})

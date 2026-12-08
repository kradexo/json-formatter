import { describe, expect, it } from 'vitest'
import { parseJson } from './validate'

const hint = (text: string) => {
  const p = parseJson(text)
  return p.kind === 'error' ? p.hint : 'valid'
}

describe('error hints', () => {
  it.each([
    ['{"a": 1,}', 'trailing comma'],
    ["{'a': 1}", 'double quotes'],
    ['{a: 1}', 'key in double quotes'],
    ['{"a": 1 "b": 2}', 'comma is missing'],
    ['{"a": True}', 'lowercase'],
    ['{"a": 1, // note\n}', 'comments'],
    ['{"a": [1, 2', 'ends too early'],
    ['[1,,2]', 'extra comma'],
  ])('%s', (text, expected) => {
    expect(hint(text)).toContain(expected)
  })
})

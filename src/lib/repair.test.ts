import { describe, expect, it } from 'vitest'
import { repair, stringify, unstringify } from './repair'

function fixed(text: string) {
  const r = repair(text)
  if (!r.ok) throw new Error(r.message)
  return r.value
}

describe('repair', () => {
  it('removes trailing commas', () => {
    expect(fixed('{"a": 1, "b": [1, 2,],}')).toEqual({ a: 1, b: [1, 2] })
  })

  it('quotes keys and converts single quotes', () => {
    expect(fixed("{name: 'Ravi', city: 'Pune'}")).toEqual({ name: 'Ravi', city: 'Pune' })
  })

  it('strips comments', () => {
    expect(fixed('{\n  // trip id\n  "id": 7 /* note */\n}')).toEqual({ id: 7 })
  })

  it('converts Python constants', () => {
    expect(fixed('{"a": True, "b": False, "c": None}')).toEqual({ a: true, b: false, c: null })
  })

  it('closes truncated input', () => {
    expect(fixed('{"a": [1, 2')).toEqual({ a: [1, 2] })
  })

  it('reports failure for input it cannot fix', () => {
    expect(repair('{{{').ok).toBe(false)
  })
})

describe('stringify', () => {
  it('produces an escaped JSON string that round-trips', () => {
    const value = { name: 'Ravi "R"', n: 1 }
    const s = stringify(value)
    expect(s).toBe('"{\\"name\\":\\"Ravi \\\\\\"R\\\\\\"\\",\\"n\\":1}"')
    expect(unstringify(s)).toEqual(value)
  })

  it('unstringify rejects a non-string', () => {
    expect(() => unstringify('{"a":1}')).toThrow('Not a JSON string')
  })
})

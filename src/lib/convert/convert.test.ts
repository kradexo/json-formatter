import { load } from 'js-yaml'
import { describe, expect, it } from 'vitest'
import { pickRows, toCsv } from './csv'
import { tagName, toXml } from './xml'
import { toYaml } from './yaml'

const trips = {
  trips: [
    { id: 'T-1', fare: 245.5, rider: { name: 'Ravi' }, tags: ['a', 'b'] },
    { id: 'T-2', fare: 118, note: 'late, "rainy"' },
  ],
}

describe('toYaml', () => {
  it('round-trips back to the same data', () => {
    expect(load(toYaml(trips))).toEqual(trips)
  })

  it('quotes strings that would otherwise change type', () => {
    expect(load(toYaml({ a: 'true', b: '123', c: 'null' }))).toEqual({ a: 'true', b: '123', c: 'null' })
  })
})

describe('toCsv', () => {
  it('uses the first array in an object, flattens nested keys and escapes cells', () => {
    expect(toCsv(trips)).toBe(
      [
        'id,fare,rider.name,tags,note',
        'T-1,245.5,Ravi,"[""a"",""b""]",',
        'T-2,118,,,"late, ""rainy"""',
      ].join('\n'),
    )
  })

  it('handles an array of primitives', () => {
    expect(toCsv([1, 'x'])).toBe('value\n1\nx')
  })

  it('picks rows from a plain object when there is no array', () => {
    expect(pickRows({ a: 1 })).toEqual([{ a: 1 }])
  })
})

describe('toXml', () => {
  it('converts nested objects and repeats array elements', () => {
    expect(toXml({ driver: { name: 'A & B' }, tags: ['x', 'y'], promo: null })).toBe(
      [
        '<?xml version="1.0" encoding="UTF-8"?>',
        '<root>',
        '  <driver>',
        '    <name>A &amp; B</name>',
        '  </driver>',
        '  <tags>x</tags>',
        '  <tags>y</tags>',
        '  <promo/>',
        '</root>',
      ].join('\n'),
    )
  })

  it('wraps a top-level array in item elements', () => {
    expect(toXml([1, 2])).toBe('<?xml version="1.0" encoding="UTF-8"?>\n<root>\n  <item>1</item>\n  <item>2</item>\n</root>')
  })

  it('makes keys into valid tag names', () => {
    expect(tagName('first name')).toBe('first_name')
    expect(tagName('1st')).toBe('_1st')
    expect(tagName('xmlns')).toBe('_xmlns')
  })
})

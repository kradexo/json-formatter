import { describe, expect, it } from 'vitest'
import { toCsv } from './convert/csv'
import { toTypeScript } from './convert/typescript'
import { toXml } from './convert/xml'
import { toYaml } from './convert/yaml'
import { diffJson } from './diff'
import { beautify, minify } from './format'
import { computeStats } from './stats'
import { parseJson } from './validate'

const BIG = '{"id":12345678901234567890,"price":0.12345678901234567891,"n":[1,98765432109876543210]}'

function value(text: string) {
  const p = parseJson(text)
  if (p.kind !== 'ok') throw new Error('invalid')
  return p.value
}

describe('big numbers', () => {
  it('keep every digit through minify, beautify and sort', () => {
    const v = value(BIG)
    expect(minify(v)).toBe(BIG)
    expect(minify(v, true)).toBe('{"id":12345678901234567890,"n":[1,98765432109876543210],"price":0.12345678901234567891}')
    expect(beautify(v, 2)).toContain('"id": 12345678901234567890')
  })

  it('leave normal documents on the native parser', () => {
    expect(value('{"a":1.5,"b":[2]}')).toEqual({ a: 1.5, b: [2] })
  })

  it('show exact digits in converters, stats and diff', () => {
    const v = value(BIG)
    expect(toYaml(v)).toContain("id: '12345678901234567890'")
    expect(toXml(v)).toContain('<id>12345678901234567890</id>')
    expect(toCsv(v)).toBe('value\n1\n98765432109876543210')
    expect(toTypeScript(v)).toContain('id: number')
    expect(computeStats(BIG, v).keys).toBe(3)
    expect(diffJson(v, value(BIG))).toEqual([])
    expect(diffJson(v, value(BIG.replace('3210]', '3211]')))).toHaveLength(1)
  })
})

import Ajv2020 from 'ajv/dist/2020'
import { describe, expect, it } from 'vitest'
import { SAMPLE } from '../sample'
import { toJsonSchemaObject } from './schema'

describe('toJsonSchemaObject', () => {
  it('infers types, required keys and merged array items', () => {
    const s = toJsonSchemaObject({ id: 1, items: [{ a: 'x', b: 1.5 }, { a: 'y', b: null }, { a: 'z' }] })
    expect(s).toEqual({
      $schema: 'https://json-schema.org/draft/2020-12/schema',
      type: 'object',
      properties: {
        id: { type: 'integer' },
        items: {
          type: 'array',
          items: {
            type: 'object',
            properties: { a: { type: 'string' }, b: { type: ['number', 'null'] } },
            required: ['a'],
          },
        },
      },
      required: ['id', 'items'],
    })
  })

  it('produces a schema that the sample itself passes', () => {
    const validate = new Ajv2020({ strict: false }).compile(toJsonSchemaObject(SAMPLE))
    expect(validate(SAMPLE)).toBe(true)
    expect(validate({ ...SAMPLE, driver: { ...SAMPLE.driver, rating: 'high' } })).toBe(false)
  })
})

import { describe, expect, it } from 'vitest'
import { toTypeScript } from './typescript'

describe('toTypeScript', () => {
  it('builds nested interfaces and marks missing keys optional', () => {
    const ts = toTypeScript({ driver: { id: 1, name: 'Ravi' }, trips: [{ id: 'T-1', fare: 2 }, { id: 'T-2', note: null }], 'first name': 'x' })
    expect(ts).toBe(
      [
        'export interface Root {',
        '  driver: Driver',
        '  trips: Trip[]',
        '  "first name": string',
        '}',
        '',
        'export interface Driver {',
        '  id: number',
        '  name: string',
        '}',
        '',
        'export interface Trip {',
        '  id: string',
        '  fare?: number',
        '  note?: null',
        '}',
        '',
      ].join('\n'),
    )
  })

  it('handles arrays at the root, mixed arrays and empty arrays', () => {
    expect(toTypeScript([1, 'a', []])).toBe('export type Root = (number | string | unknown[])[]\n')
  })
})

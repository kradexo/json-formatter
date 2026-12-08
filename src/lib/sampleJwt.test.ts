import { describe, expect, it } from 'vitest'
import { decodeJwt } from './jwt'
import { makeSampleJwt } from './sampleJwt'

function seeded(seed: number) {
  return () => {
    seed = (seed * 16807) % 2147483647
    return (seed - 1) / 2147483646
  }
}

const payloadOf = (token: string) => JSON.parse(atob(token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/')))

describe('makeSampleJwt', () => {
  it('makes a token the JWT tab can decode', () => {
    const token = makeSampleJwt()
    expect(token.split('.')).toHaveLength(3)
    expect(token).toMatch(/^[\w-]+\.[\w-]+\.[\w-]+$/)
    const d = decodeJwt(token)
    expect(d).toMatchObject({ ok: true })
  })

  it('gives a different token each time', () => {
    const tokens = new Set(Array.from({ length: 20 }, () => makeSampleJwt()))
    expect(tokens.size).toBe(20)
  })

  it('is valid for an hour from now, or expired an hour ago', () => {
    const now = Date.UTC(2026, 11, 9, 12)
    const nowSec = now / 1000
    const kinds = new Set<string>()
    const rand = seeded(7)
    for (let i = 0; i < 30; i++) {
      const p = payloadOf(makeSampleJwt(rand, now))
      if (p.exp > nowSec) {
        expect(p).toMatchObject({ iat: nowSec, exp: nowSec + 3600 })
        kinds.add('valid')
      } else {
        expect(p).toMatchObject({ iat: nowSec - 7200, exp: nowSec - 3600 })
        kinds.add('expired')
      }
      expect(p.sub).toMatch(/^\d{4}$/)
    }
    expect(kinds).toEqual(new Set(['valid', 'expired']))
  })
})

import { describe, expect, it } from 'vitest'
import { decodeJwt } from './jwt'

const enc = (o: object) => btoa(JSON.stringify(o)).replace(/=+$/, '').replace(/\+/g, '-').replace(/\//g, '_')
const token = `${enc({ alg: 'HS256', typ: 'JWT' })}.${enc({ sub: '42', name: 'Ravi', exp: 1700000000, iat: 1690000000 })}.sig`

describe('decodeJwt', () => {
  it('decodes header, payload and time claims', () => {
    const d = decodeJwt(`Bearer ${token}`, 1_800_000_000_000)
    expect(d.ok && d.header.alg).toBe('HS256')
    expect(d.ok && d.payload).toMatchObject({ sub: '42', exp: 1700000000 })
    expect(d.ok && d.claims.map((c) => [c.name, c.note])).toEqual([
      ['exp', 'Expired'],
      ['iat', ''],
    ])
  })

  it('keeps UTF-8 characters', () => {
    const utf8 = btoa(String.fromCharCode(...new TextEncoder().encode('{"name":"Rāvi"}'))).replace(/=+$/, '')
    const d = decodeJwt(`${enc({ alg: 'none' })}.${utf8}.`)
    expect(d.ok && d.payload).toEqual({ name: 'Rāvi' })
  })

  it('explains a malformed token', () => {
    expect(decodeJwt('abc')).toMatchObject({ ok: false })
  })
})

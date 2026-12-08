const NAMES = ['Ravi Kumar', 'Priya Sharma', 'Amit Verma', 'Neha Gupta', 'Arjun Mehta', 'Sara Khan', 'Vikram Rao', 'Ananya Iyer']
const ROLES = ['driver', 'rider', 'admin', 'support']
const B64URL = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_'

function base64url(text: string) {
  return btoa(String.fromCharCode(...new TextEncoder().encode(text)))
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/, '')
}

/**
 * A made-up token with fresh claims on every call, for trying the JWT tab.
 * The signature is random bytes, not a real signature: the tab only decodes.
 * About one in three is already expired, so both states can be seen.
 */
export function makeSampleJwt(random: () => number = Math.random, now: number = Date.now()): string {
  const pick = <T,>(list: T[]) => list[Math.floor(random() * list.length)]
  const nowSec = Math.floor(now / 1000)
  const expired = random() < 1 / 3
  const iat = expired ? nowSec - 2 * 3600 : nowSec
  const exp = expired ? nowSec - 3600 : nowSec + 3600
  const header = { alg: 'HS256', typ: 'JWT' }
  const payload = {
    sub: String(1000 + Math.floor(random() * 9000)),
    name: pick(NAMES),
    role: pick(ROLES),
    jti: Array.from({ length: 12 }, () => pick([...'0123456789abcdef'])).join(''),
    iat,
    exp,
  }
  const signature = Array.from({ length: 43 }, () => pick([...B64URL])).join('')
  return `${base64url(JSON.stringify(header))}.${base64url(JSON.stringify(payload))}.${signature}`
}

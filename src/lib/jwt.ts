export type DecodedJwt =
  | { ok: true; header: Record<string, unknown>; payload: unknown; signature: string; claims: Claim[] }
  | { ok: false; message: string }

export type Claim = { name: string; label: string; date: Date; note: string }

function b64url(part: string): string {
  const b64 = part.replace(/-/g, '+').replace(/_/g, '/').padEnd(Math.ceil(part.length / 4) * 4, '=')
  const bytes = Uint8Array.from(atob(b64), (c) => c.charCodeAt(0))
  return new TextDecoder().decode(bytes)
}

const TIME_CLAIMS: Record<string, string> = { exp: 'Expires', iat: 'Issued at', nbf: 'Not valid before' }

/** Reads a JWT's header and payload. The signature is NOT verified: that needs the issuer's key. */
export function decodeJwt(token: string, now = Date.now()): DecodedJwt {
  const parts = token.trim().replace(/^Bearer\s+/i, '').split('.')
  if (parts.length !== 3 || !parts[0] || !parts[1]) return { ok: false, message: 'A JWT has three parts separated by dots: header.payload.signature' }
  let header: Record<string, unknown>, payload: unknown
  try {
    header = JSON.parse(b64url(parts[0]))
  } catch {
    return { ok: false, message: 'The header (first part) is not valid base64url JSON' }
  }
  try {
    payload = JSON.parse(b64url(parts[1]))
  } catch {
    return { ok: false, message: 'The payload (second part) is not valid base64url JSON' }
  }
  const claims: Claim[] = []
  if (payload && typeof payload === 'object') {
    for (const [name, label] of Object.entries(TIME_CLAIMS)) {
      const v = (payload as Record<string, unknown>)[name]
      if (typeof v !== 'number') continue
      const date = new Date(v * 1000)
      let note = ''
      if (name === 'exp') note = date.getTime() < now ? 'Expired' : 'Not expired'
      if (name === 'nbf') note = date.getTime() > now ? 'Not active yet' : 'Active'
      claims.push({ name, label, date, note })
    }
  }
  return { ok: true, header, payload, signature: parts[2], claims }
}

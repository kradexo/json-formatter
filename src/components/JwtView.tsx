import { useMemo } from 'react'
import { decodeJwt } from '../lib/jwt'
import { useStore } from '../store'

const SAMPLE_JWT =
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiIxMDQyIiwibmFtZSI6IlJhdmkgS3VtYXIiLCJyb2xlIjoiZHJpdmVyIiwiaWF0IjoxNzY1MTgwMDAwLCJleHAiOjE3NjUxODM2MDB9.c2lnbmF0dXJlLW5vdC12ZXJpZmllZA'

const pretty = (v: unknown) => JSON.stringify(v, null, 2)

export default function JwtView() {
  const token = useStore((s) => s.jwtText)
  const setToken = useStore((s) => s.setJwtText)
  const decoded = useMemo(() => (token.trim() ? decodeJwt(token) : null), [token])

  return (
    <div className="jwt">
      <div className="jwt-input">
        <div className="diff-head">
          <span>Token</span>
          <button className="link-btn" onClick={() => setToken(SAMPLE_JWT)}>
            Try a sample token
          </button>
        </div>
        <textarea
          className="mono"
          aria-label="JWT token"
          placeholder="Paste a JWT (eyJhbGciOi…). It is decoded here in your browser and never sent anywhere."
          value={token}
          onChange={(e) => setToken(e.target.value)}
          spellCheck={false}
        />
      </div>
      <div className="jwt-out" data-testid="jwt-out">
        {!decoded && <div className="t-meta">The header, payload and expiry will show here.</div>}
        {decoded && !decoded.ok && <div className="diff-bad">{decoded.message}</div>}
        {decoded?.ok && (
          <>
            <p className="warn">
              ⚠ Decoded only. The signature is not checked, so do not trust these claims until your server verifies the token.
            </p>
            {decoded.claims.length > 0 && (
              <table className="data-table claims">
                <tbody>
                  {decoded.claims.map((c) => (
                    <tr key={c.name}>
                      <th>
                        {c.label} <span className="t-meta">({c.name})</span>
                      </th>
                      <td>{c.date.toLocaleString()}</td>
                      <td className={c.note === 'Expired' || c.note === 'Not active yet' ? 'bad' : 'good'}>{c.note}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
            <h4>Header</h4>
            <pre className="convert-out">{pretty(decoded.header)}</pre>
            <h4>Payload</h4>
            <pre className="convert-out">{pretty(decoded.payload)}</pre>
            <button
              className="btn"
              onClick={() => {
                useStore.getState().commit(pretty(decoded.payload))
                useStore.getState().setView('raw')
                useStore.getState().showToast('Payload opened in Raw')
              }}
            >
              Open payload in Raw
            </button>
          </>
        )}
      </div>
    </div>
  )
}

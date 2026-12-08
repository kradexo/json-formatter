/** What a string or number value looks like, so the tree can show a picture, colour swatch, link or date. */
export type Preview =
  | { kind: 'image'; url: string }
  | { kind: 'url'; url: string }
  | { kind: 'color'; color: string }
  | { kind: 'date'; date: Date }
  | null

const URL_RE = /^https?:\/\/[^\s"<>]+$/i
const IMAGE_RE = /\.(png|jpe?g|gif|webp|svg|avif|bmp|ico)(\?[^\s]*)?$/i
const COLOR_RE = /^(#(?:[0-9a-f]{3,4}|[0-9a-f]{6}|[0-9a-f]{8})|(?:rgb|hsl)a?\([\d\s.,%/+-]+\))$/i
const DATE_RE = /^\d{4}-\d{2}-\d{2}(?:[T ]\d{2}:\d{2}(?::\d{2}(?:\.\d+)?)?(?:Z|[+-]\d{2}:?\d{2})?)?$/
// Keys that usually hold Unix times: exp, iat, createdAt, updated_at, timestamp…
const TIME_KEY_RE = /^(exp|iat|nbf|ts|time|timestamp|date)$|(At|_at|Time|_time|Date|_date)$/

export function previewOf(value: unknown, key?: string | number): Preview {
  if (typeof value === 'string') {
    const s = value.trim()
    if (URL_RE.test(s)) return IMAGE_RE.test(s) ? { kind: 'image', url: s } : { kind: 'url', url: s }
    if (COLOR_RE.test(s)) return { kind: 'color', color: s }
    if (DATE_RE.test(s)) {
      const d = new Date(s)
      if (!Number.isNaN(d.getTime())) return { kind: 'date', date: d }
    }
    return null
  }
  if (typeof value === 'number' && typeof key === 'string' && TIME_KEY_RE.test(key)) {
    // seconds (10 digits) or milliseconds (13 digits) between 2001 and 2286
    if (value >= 1e9 && value < 1e10) return { kind: 'date', date: new Date(value * 1000) }
    if (value >= 1e12 && value < 1e13) return { kind: 'date', date: new Date(value) }
  }
  return null
}

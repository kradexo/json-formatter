import { isObj, scalarText } from '../json'

function escapeXml(s: string) {
  return s.replace(/[<>&'"]/g, (c) => ({ '<': '&lt;', '>': '&gt;', '&': '&amp;', "'": '&apos;', '"': '&quot;' })[c]!)
}

export function tagName(key: string): string {
  let t = key.replace(/[^\w.-]/g, '_')
  if (!/^[A-Za-z_]/.test(t)) t = `_${t}`
  if (/^xml/i.test(t)) t = `_${t}`
  return t
}

function node(value: unknown, tag: string, depth: number): string {
  const pad = '  '.repeat(depth)
  if (Array.isArray(value)) return value.map((v) => node(v, tag, depth)).join('\n')
  if (isObj(value)) {
    const entries = Object.entries(value)
    if (!entries.length) return `${pad}<${tag}/>`
    const inner = entries.map(([k, v]) => node(v, tagName(k), depth + 1)).join('\n')
    return `${pad}<${tag}>\n${inner}\n${pad}</${tag}>`
  }
  if (value === null) return `${pad}<${tag}/>`
  return `${pad}<${tag}>${escapeXml(scalarText(value))}</${tag}>`
}

export function toXml(value: unknown, root = 'root'): string {
  const body = Array.isArray(value) ? node({ item: value }, root, 0) : node(value, root, 0)
  return `<?xml version="1.0" encoding="UTF-8"?>\n${body}`
}

import { hasBig, isObj, markBig, toJson } from './json'

export type Indent = 2 | 4 | 'tab'

export function sortDeep(value: unknown): unknown {
  if (Array.isArray(value)) return value.map(sortDeep)
  if (isObj(value)) {
    const out: Record<string, unknown> = {}
    for (const key of Object.keys(value).sort()) out[key] = sortDeep((value as Record<string, unknown>)[key])
    return out
  }
  return value
}

export function beautify(value: unknown, indent: Indent = 2, sortKeys = false): string {
  return toJson(prepare(value, sortKeys), indent === 'tab' ? '\t' : indent)
}

export function minify(value: unknown, sortKeys = false): string {
  return toJson(prepare(value, sortKeys))
}

function prepare(value: unknown, sortKeys: boolean) {
  if (!sortKeys) return value
  const sorted = sortDeep(value)
  return hasBig(value) ? markBig(sorted) : sorted
}

/**
 * Puts value's keys back in the order they had in `reference` (the document before sorting).
 * Keys added since keep their place after the known ones, so edits made while sorted are kept.
 */
export function restoreOrder(value: unknown, reference: unknown): unknown {
  const walk = (v: unknown, ref: unknown): unknown => {
    if (Array.isArray(v)) return v.map((item, i) => walk(item, Array.isArray(ref) ? ref[i] : undefined))
    if (!isObj(v)) return v
    const refKeys = isObj(ref) ? Object.keys(ref) : []
    const keys = [...refKeys.filter((k) => k in v), ...Object.keys(v).filter((k) => !refKeys.includes(k))]
    const out: Record<string, unknown> = {}
    for (const k of keys) out[k] = walk(v[k], isObj(ref) ? ref[k] : undefined)
    return out
  }
  const out = walk(value, reference)
  return hasBig(value) ? markBig(out) : out
}

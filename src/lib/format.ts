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

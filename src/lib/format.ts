export type Indent = 2 | 4 | 'tab'

export function sortDeep(value: unknown): unknown {
  if (Array.isArray(value)) return value.map(sortDeep)
  if (value && typeof value === 'object') {
    const out: Record<string, unknown> = {}
    for (const key of Object.keys(value).sort()) out[key] = sortDeep((value as Record<string, unknown>)[key])
    return out
  }
  return value
}

export function beautify(value: unknown, indent: Indent = 2, sortKeys = false): string {
  return JSON.stringify(sortKeys ? sortDeep(value) : value, null, indent === 'tab' ? '\t' : indent)
}

export function minify(value: unknown, sortKeys = false): string {
  return JSON.stringify(sortKeys ? sortDeep(value) : value)
}

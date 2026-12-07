type Row = Record<string, unknown>

const isObject = (v: unknown): v is Row => !!v && typeof v === 'object' && !Array.isArray(v)

function flatten(obj: Row, prefix = '', out: Row = {}): Row {
  for (const [k, v] of Object.entries(obj)) {
    const key = prefix ? `${prefix}.${k}` : k
    if (isObject(v)) flatten(v, key, out)
    else out[key] = Array.isArray(v) ? JSON.stringify(v) : v
  }
  return out
}

function cell(v: unknown): string {
  const s = v === null || v === undefined ? '' : String(v)
  return /[",\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s
}

// Rows come from the top-level array, or the first array-valued property of an object, else the value itself.
export function pickRows(value: unknown): unknown[] {
  if (Array.isArray(value)) return value
  if (isObject(value)) return Object.values(value).find(Array.isArray) ?? [value]
  return [value]
}

export function toCsv(value: unknown): string {
  const rows = pickRows(value).map((r) => (isObject(r) ? flatten(r) : { value: r }))
  const columns = [...new Set(rows.flatMap((r) => Object.keys(r)))]
  return [columns.map(cell).join(','), ...rows.map((r) => columns.map((c) => cell(r[c])).join(','))].join('\n')
}

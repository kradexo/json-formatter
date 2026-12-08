import { isObj } from './json'

export type Suggestion = { path: string; label: string }

const SAMPLE_ROWS = 300
const MAX_DEPTH = 6

const ident = (k: string) => /^[A-Za-z_$][\w$]*$/.test(k)
const child = (path: string, key: string) => (ident(key) ? `${path}.${key}` : `${path}['${key.replace(/'/g, "\\'")}']`)
const quote = (s: string) => JSON.stringify(s)
const field = (key: string) => (ident(key) ? `@.${key}` : `@['${key.replace(/'/g, "\\'")}']`)

/** The largest array of objects, preferring shallower ones; its rows drive the record-based queries. */
function findRecords(value: unknown): { path: string; name: string; rows: Record<string, unknown>[] } | null {
  let best: { path: string; name: string; rows: Record<string, unknown>[]; depth: number } | null = null
  const walk = (v: unknown, path: string, name: string, depth: number) => {
    if (depth > MAX_DEPTH) return
    if (Array.isArray(v)) {
      const rows = v.filter(isObj)
      if (rows.length >= 2 && rows.length >= v.length / 2 && (!best || rows.length > best.rows.length || (rows.length === best.rows.length && depth < best.depth)))
        best = { path, name, rows, depth }
      v.slice(0, 20).forEach((x, i) => walk(x, `${path}[${i}]`, name, depth + 1))
    } else if (isObj(v)) {
      for (const [k, x] of Object.entries(v)) walk(x, child(path, k), k, depth + 1)
    }
  }
  walk(value, '$', 'items', 0)
  return best
}

type FieldInfo = { key: string; numbers: number[]; strings: string[]; present: number }

function fieldsOf(rows: Record<string, unknown>[]): FieldInfo[] {
  const map = new Map<string, FieldInfo>()
  for (const row of rows.slice(0, SAMPLE_ROWS)) {
    for (const [key, v] of Object.entries(row)) {
      let f = map.get(key)
      if (!f) map.set(key, (f = { key, numbers: [], strings: [], present: 0 }))
      f.present++
      if (typeof v === 'number' && Number.isFinite(v)) f.numbers.push(v)
      else if (typeof v === 'string') f.strings.push(v)
    }
  }
  return [...map.values()]
}

const isIdKey = (k: string) => /^(id|_id|uuid|key)$/i.test(k) || /(Id|_id|ID)$/.test(k)
const isNameKey = (k: string) => /^(name|title|label|email|username|full_?name)$/i.test(k)

function median(nums: number[]) {
  const s = [...nums].sort((a, b) => a - b)
  return s[Math.floor(s.length / 2)]
}

/** A threshold that reads well: the median, rounded to two significant figures. */
function niceThreshold(nums: number[]) {
  const m = median(nums)
  if (Math.abs(m) < 10) return Math.round(m * 10) / 10
  const p = 10 ** (Math.floor(Math.log10(Math.abs(m))) - 1)
  return Math.round(m / p) * p
}

/** Five JSONPath queries that return something useful for this particular document. */
export function suggestQueries(value: unknown): Suggestion[] {
  const out: Suggestion[] = []
  const add = (path: string, label: string) => {
    if (out.length < 5 && !out.some((s) => s.path === path)) out.push({ path, label })
  }

  const rec = findRecords(value)
  if (rec) {
    const fields = fieldsOf(rec.rows)
    const common = fields.filter((f) => f.present >= Math.min(rec.rows.length, SAMPLE_ROWS) / 2)
    const idField = common.find((f) => isIdKey(f.key)) ?? common.find((f) => isNameKey(f.key))
    const numField = common.find((f) => f.numbers.length >= 2 && new Set(f.numbers).size > 1 && !isIdKey(f.key))
    const catField = common.find((f) => {
      const distinct = new Set(f.strings).size
      return f.strings.length >= 2 && distinct >= 2 && distinct <= Math.max(2, Math.min(10, f.strings.length / 2)) && !isIdKey(f.key)
    })
    const pick = idField ? `.${ident(idField.key) ? idField.key : `['${idField.key}']`}` : ''
    const ofWhat = idField ? `${idField.key} values` : rec.name

    add(`${rec.path}[*]`, `all ${rec.rows.length} ${rec.name}`)
    if (idField) add(`${rec.path}[*]${pick}`, `every ${idField.key}`)
    if (numField) {
      const t = niceThreshold(numField.numbers)
      add(`${rec.path}[?(${field(numField.key)} > ${t})]`, `${rec.name} with ${numField.key} above ${t}`)
    }
    if (catField) {
      const counts = new Map<string, number>()
      for (const s of catField.strings) counts.set(s, (counts.get(s) ?? 0) + 1)
      const top = [...counts.entries()].sort((a, b) => b[1] - a[1])[0][0]
      add(`${rec.path}[?(${field(catField.key)} == ${quote(top)})]${pick}`, `${ofWhat} where ${catField.key} is ${top}`)
    }
    add(`${rec.path}[0]`, `first of ${rec.name}`)
    add(`${rec.path}[-1:]`, `last of ${rec.name}`)
  }

  if (isObj(value)) {
    for (const [k, v] of Object.entries(value)) {
      if (v && typeof v === 'object') add(child('$', k), `the ${k} section`)
    }
  }
  add('$.*', 'top-level values')
  add('$..*', 'every value')
  add('$..[0]', 'first item of each array')
  return out
}

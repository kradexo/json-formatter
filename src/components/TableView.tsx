import { useDeferredValue, useMemo, useState } from 'react'
import { flatten } from '../lib/convert/csv'
import { isBig, isObj, scalarText } from '../lib/json'
import { childPath } from '../lib/path'
import { useStore } from '../store'

const PAGE = 500

/** The array shown as rows: the document itself, or its first array property. */
function pickTable(value: unknown): { path: string; rows: unknown[] } {
  if (Array.isArray(value)) return { path: '$', rows: value }
  if (isObj(value)) {
    const entry = Object.entries(value).find(([, v]) => Array.isArray(v))
    if (entry) return { path: childPath('$', entry[0]), rows: entry[1] as unknown[] }
  }
  return { path: '$', rows: [value] }
}

const cellText = (v: unknown) => (v === undefined ? '' : v === null ? 'null' : scalarText(v))

function cellClass(v: unknown) {
  if (v === null) return 't-null'
  if (typeof v === 'number' || isBig(v)) return 't-num'
  if (typeof v === 'boolean') return 't-bool'
  if (typeof v === 'string' && /^[[{]/.test(v)) return 't-meta'
  return 't-str'
}

function compare(a: unknown, b: unknown): number {
  if (a === undefined || a === null) return b === undefined || b === null ? 0 : 1
  if (b === undefined || b === null) return -1
  const na = typeof a === 'number' ? a : isBig(a) ? Number(a.value) : NaN
  const nb = typeof b === 'number' ? b : isBig(b) ? Number(b.value) : NaN
  if (!Number.isNaN(na) && !Number.isNaN(nb)) return na - nb
  return cellText(a).localeCompare(cellText(b), undefined, { numeric: true })
}

export function TableView() {
  const parsed = useStore((s) => s.parsed)
  const value = parsed.kind === 'ok' ? parsed.value : undefined
  const [sort, setSort] = useState<{ col: string; dir: 1 | -1 } | null>(null)
  const [query, setQuery] = useState('')
  const [limit, setLimit] = useState(PAGE)
  const q = useDeferredValue(query.trim().toLowerCase())

  const table = useMemo(() => {
    if (value === undefined) return null
    const { path, rows } = pickTable(value)
    const flat = rows.map((r) => (isObj(r) ? flatten(r) : { value: r }))
    const columns = [...new Set(flat.flatMap((r) => Object.keys(r)))]
    return { path, rows: flat, columns }
  }, [value])

  const shown = useMemo(() => {
    if (!table) return []
    let rows = table.rows.map((r, i) => ({ r, i }))
    if (q) rows = rows.filter(({ r }) => table.columns.some((c) => cellText(r[c]).toLowerCase().includes(q)))
    if (sort) rows = [...rows].sort((a, b) => compare(a.r[sort.col], b.r[sort.col]) * sort.dir)
    return rows
  }, [table, q, sort])

  if (parsed.kind === 'empty') return <div className="empty">Paste JSON in the Raw tab to see it as a table.</div>
  if (parsed.kind === 'error' || !table) return <div className="empty">Fix the JSON error first — see the status bar below.</div>

  const toggleSort = (col: string) =>
    setSort((s) => (s?.col !== col ? { col, dir: 1 } : s.dir === 1 ? { col, dir: -1 } : null))

  return (
    <div className="tree-wrap">
      <div className="tree-search">
        <input
          type="search"
          className="input"
          placeholder="Filter rows"
          aria-label="Filter rows"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
        <span className="t-meta">
          {table.path} · {shown.length === table.rows.length ? `${table.rows.length} rows` : `${shown.length} of ${table.rows.length} rows`} ·{' '}
          {table.columns.length} columns
        </span>
      </div>
      <div className="table-scroll" data-testid="table">
        <table className="data-table">
          <thead>
            <tr>
              <th className="row-no">#</th>
              {table.columns.map((c) => (
                <th key={c}>
                  <button onClick={() => toggleSort(c)} aria-label={`Sort by ${c}`}>
                    {c}
                    <span className="sort-mark">{sort?.col === c ? (sort.dir === 1 ? ' ▲' : ' ▼') : ''}</span>
                  </button>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {shown.slice(0, limit).map(({ r, i }) => (
              <tr key={i}>
                <td className="row-no">{i}</td>
                {table.columns.map((c) => (
                  <td key={c} className={cellClass(r[c])} title={cellText(r[c])}>
                    {cellText(r[c])}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
        {shown.length > limit && (
          <button className="t-more" onClick={() => setLimit(limit + PAGE)}>
            Show {Math.min(PAGE, shown.length - limit)} more of {shown.length - limit} remaining
          </button>
        )}
      </div>
    </div>
  )
}

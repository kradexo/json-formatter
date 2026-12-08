import { JSONPath } from 'jsonpath-plus'
import { stringify as exact } from 'lossless-json'
import { useDeferredValue, useMemo } from 'react'
import { copyText } from '../lib/files'
import { suggestQueries } from '../lib/querySuggest'
import { useStore } from '../store'

type Result = { ok: true; items: { path: string; value: unknown }[] } | { ok: false; message: string }

export default function QueryView() {
  const parsed = useStore((s) => s.parsed)
  const query = useStore((s) => s.queryText)
  const setQuery = useStore((s) => s.setQueryText)
  const showToast = useStore((s) => s.showToast)
  const q = useDeferredValue(query.trim())
  const value = parsed.kind === 'ok' ? parsed.value : undefined
  const suggestions = useMemo(() => (value === undefined ? [] : suggestQueries(value)), [value])

  const result = useMemo((): Result | null => {
    if (value === undefined || !q) return null
    try {
      const items = JSONPath({ path: q, json: value as object, resultType: 'all', eval: 'safe' }) as {
        path: string
        value: unknown
      }[]
      return { ok: true, items: items.map((r) => ({ path: r.path, value: r.value })) }
    } catch (e) {
      return { ok: false, message: (e as Error).message }
    }
  }, [value, q])

  if (parsed.kind === 'empty') return <div className="empty">Paste JSON in the Raw tab, then query it here.</div>
  if (parsed.kind === 'error') return <div className="empty">Fix the JSON error first — see the status bar below.</div>

  const output = result?.ok ? (exact(result.items.map((i) => i.value), null, 2) ?? '[]') : ''

  return (
    <div className="tree-wrap">
      <div className="query-bar">
        <input
          className="input mono"
          aria-label="JSONPath query"
          placeholder="$.trips[?(@.fare > 200)].id"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          spellCheck={false}
        />
        <button className="btn" onClick={() => (output ? copyText(output).then(() => showToast('Result copied')) : showToast('No result'))}>
          ⧉ Copy result
        </button>
        <button
          className="btn"
          onClick={() => {
            if (!output) return showToast('No result')
            useStore.getState().commit(output)
            useStore.getState().setView('raw')
            showToast('Result opened in Raw. Undo brings the original back')
          }}
        >
          Open in Raw
        </button>
      </div>
      <div className="chips" data-testid="query-suggestions">
        {suggestions.map((s) => (
          <button key={s.path} className="chip" onClick={() => setQuery(s.path)} title={s.path}>
            {s.label}
          </button>
        ))}
      </div>
      <div className="query-out" data-testid="query-out">
        {!result && <div className="t-meta">Type a JSONPath query, or pick an example above.</div>}
        {result && !result.ok && <div className="diff-bad">Query error: {result.message}</div>}
        {result?.ok && (
          <>
            <div className="t-meta" data-testid="query-count">
              {result.items.length} result{result.items.length === 1 ? '' : 's'}
            </div>
            <pre className="convert-out">{output}</pre>
          </>
        )}
      </div>
    </div>
  )
}

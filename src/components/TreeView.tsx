import { useState } from 'react'
import { useStore } from '../store'

const PAGE = 200

function Leaf({ value }: { value: unknown }) {
  if (value === null) return <span className="t-null">null</span>
  if (typeof value === 'string') return <span className="t-str">"{value}"</span>
  if (typeof value === 'number') return <span className="t-num">{value}</span>
  return <span className="t-bool">{String(value)}</span>
}

function Node({ name, value, depth }: { name?: string | number; value: unknown; depth: number }) {
  const [open, setOpen] = useState(depth < 2)
  const [limit, setLimit] = useState(PAGE)
  const label =
    name === undefined ? null : (
      <>
        <span className={typeof name === 'number' ? 't-idx' : 't-key'}>{name}</span>
        <span className="t-punc">: </span>
      </>
    )

  if (!value || typeof value !== 'object')
    return (
      <div className="t-row t-leaf">
        {label}
        <Leaf value={value} />
      </div>
    )

  const isArray = Array.isArray(value)
  const entries: [string | number, unknown][] = isArray ? value.map((v, i) => [i, v]) : Object.entries(value)
  const count = entries.length

  return (
    <div className="t-node">
      <button className="t-row t-toggle" aria-expanded={open} onClick={() => setOpen(!open)}>
        <span className="t-caret">{count ? '▸' : ''}</span>
        {label}
        <span className="t-meta">{isArray ? `[${count}]` : `{${count}}`}</span>
      </button>
      {open && count > 0 && (
        <div className="t-children">
          {entries.slice(0, limit).map(([k, v]) => (
            <Node key={k} name={k} value={v} depth={depth + 1} />
          ))}
          {count > limit && (
            <button className="t-more" onClick={() => setLimit(limit + PAGE)}>
              Show {Math.min(PAGE, count - limit)} more of {count - limit} remaining
            </button>
          )}
        </div>
      )}
    </div>
  )
}

export function TreeView() {
  const parsed = useStore((s) => s.parsed)
  const text = useStore((s) => s.text)

  if (parsed.kind === 'empty') return <div className="empty">Paste JSON in the Raw tab to explore it as a tree.</div>
  if (parsed.kind === 'error') return <div className="empty">Fix the JSON error first — see the status bar below.</div>
  return (
    <div className="tree" data-testid="tree">
      <Node key={text} value={parsed.value} depth={0} />
    </div>
  )
}

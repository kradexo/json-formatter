import { useDeferredValue, useMemo, useState } from 'react'
import { REMOVE, parseTyped, updateAt, type Seg } from '../lib/edit'
import { copyText } from '../lib/files'
import { beautify } from '../lib/format'
import { hasBig, isBig, isContainer, markBig } from '../lib/json'
import { childPath, searchTree, type TreeFilter } from '../lib/path'
import { previewOf } from '../lib/preview'
import { useStore } from '../store'

const PAGE = 200

function ImageLink({ url }: { url: string }) {
  const [show, setShow] = useState(false)
  return (
    <span className="t-img" onMouseEnter={() => setShow(true)} onMouseLeave={() => setShow(false)}>
      <a href={url} target="_blank" rel="noopener noreferrer nofollow" className="t-str t-link">
        "{url}"
      </a>
      {/* Loaded only while hovering, so opening a document never contacts other sites by itself */}
      {show && (
        <span className="t-img-pop">
          <img src={url} alt="" referrerPolicy="no-referrer" />
        </span>
      )}
    </span>
  )
}

function Leaf({ value, name }: { value: unknown; name?: string | number }) {
  if (value === null) return <span className="t-null">null</span>
  if (isBig(value)) return <span className="t-num">{value.value}</span>
  const p = previewOf(value, name)
  if (typeof value === 'string') {
    if (p?.kind === 'image') return <ImageLink url={p.url} />
    if (p?.kind === 'url')
      return (
        <a href={p.url} target="_blank" rel="noopener noreferrer nofollow" className="t-str t-link">
          "{value}"
        </a>
      )
    return (
      <>
        {p?.kind === 'color' && <span className="t-swatch" style={{ background: p.color }} />}
        <span className="t-str">"{value}"</span>
        {p?.kind === 'date' && <span className="t-meta t-date">{p.date.toLocaleString()}</span>}
      </>
    )
  }
  if (typeof value === 'number')
    return (
      <>
        <span className="t-num">{value}</span>
        {p?.kind === 'date' && <span className="t-meta t-date">{p.date.toLocaleString()}</span>}
      </>
    )
  return <span className="t-bool">{String(value)}</span>
}

type Ctx = {
  filter: TreeFilter | null
  expanded: Map<string, boolean>
  toggle: (path: string, open: boolean) => void
  edit: (segs: Seg[], path: string, next: unknown) => void
}

function RowTools({ path, segs, ctx, onEdit }: { path: string; segs: Seg[]; ctx: Ctx; onEdit?: () => void }) {
  const showToast = useStore((s) => s.showToast)
  return (
    <span className="t-tools">
      <button
        className="t-copy"
        title={path}
        aria-label="Copy path"
        onClick={() => copyText(path).then(() => showToast(`Copied ${path}`), () => showToast('Copy blocked by browser'))}
      >
        ⧉ path
      </button>
      {onEdit && (
        <button className="t-copy" aria-label={`Edit ${path}`} onClick={onEdit}>
          ✎ edit
        </button>
      )}
      {segs.length > 0 && (
        <button className="t-copy t-del" aria-label={`Delete ${path}`} onClick={() => ctx.edit(segs, path, REMOVE)}>
          ✕
        </button>
      )}
    </span>
  )
}

function EditBox({ value, onDone }: { value: unknown; onDone: (next: unknown | undefined) => void }) {
  const [draft, setDraft] = useState(isBig(value) ? value.value : JSON.stringify(value))
  return (
    <input
      className="t-edit"
      aria-label="New value"
      autoFocus
      value={draft}
      onChange={(e) => setDraft(e.target.value)}
      onKeyDown={(e) => {
        if (e.key === 'Enter') onDone(parseTyped(draft))
        if (e.key === 'Escape') onDone(undefined)
      }}
      onBlur={() => onDone(undefined)}
      title='Enter saves, Esc cancels. Text without quotes is saved as a string; 42, true, null or {"a":1} keep their type.'
    />
  )
}

type NodeProps = { name?: string | number; value: unknown; depth: number; path: string; segs: Seg[]; ctx: Ctx }

function Node({ name, value, depth, path, segs, ctx }: NodeProps) {
  const [limit, setLimit] = useState(PAGE)
  const [editing, setEditing] = useState(false)
  const { filter } = ctx
  const hit = filter?.hits.has(path)
  const label =
    name === undefined ? null : (
      <>
        <span className={typeof name === 'number' ? 't-idx' : 't-key'}>{name}</span>
        <span className="t-punc">: </span>
      </>
    )

  if (!isContainer(value))
    return (
      <div className={`t-row t-leaf${hit ? ' t-hit' : ''}`} onDoubleClick={() => setEditing(true)}>
        {label}
        {editing ? (
          <EditBox
            value={value}
            onDone={(next) => {
              setEditing(false)
              if (next !== undefined) ctx.edit(segs, path, next)
            }}
          />
        ) : (
          <>
            <Leaf value={value} name={name} />
            <RowTools path={path} segs={segs} ctx={ctx} onEdit={() => setEditing(true)} />
          </>
        )}
      </div>
    )

  const isArray = Array.isArray(value)
  const pairs: [string | number, unknown][] = isArray ? value.map((v, i) => [i, v]) : Object.entries(value)
  let entries: [string | number, unknown, string][] = pairs.map(([k, v]) => [k, v, childPath(path, k)])
  if (filter) entries = entries.filter(([, , p]) => filter.visible.has(p))
  const count = pairs.length
  const open = filter ? true : (ctx.expanded.get(path) ?? depth < 2)

  return (
    <div className="t-node">
      <div className={`t-row${hit ? ' t-hit' : ''}`}>
        <button className="t-toggle" aria-expanded={open} onClick={() => ctx.toggle(path, !open)} disabled={!!filter}>
          <span className="t-caret">{count ? '▸' : ''}</span>
          {label}
          <span className="t-meta">{isArray ? `[${count}]` : `{${count}}`}</span>
        </button>
        <RowTools path={path} segs={segs} ctx={ctx} />
      </div>
      {open && entries.length > 0 && (
        <div className="t-children">
          {entries.slice(0, limit).map(([k, v, p]) => (
            <Node key={k} name={k} value={v} depth={depth + 1} path={p} segs={[...segs, k]} ctx={ctx} />
          ))}
          {entries.length > limit && (
            <button className="t-more" onClick={() => setLimit(limit + PAGE)}>
              Show {Math.min(PAGE, entries.length - limit)} more of {entries.length - limit} remaining
            </button>
          )}
        </div>
      )}
    </div>
  )
}

export function TreeView() {
  const parsed = useStore((s) => s.parsed)
  const [query, setQuery] = useState('')
  // Open/closed state lives here, so it survives edits that rebuild the document
  const [expanded, setExpanded] = useState(() => new Map<string, boolean>())
  const deferred = useDeferredValue(query.trim())
  const value = parsed.kind === 'ok' ? parsed.value : undefined
  const filter = useMemo(() => (deferred && value !== undefined ? searchTree(value, deferred) : null), [value, deferred])

  const ctx: Ctx = {
    filter,
    expanded,
    toggle: (path, open) => setExpanded((m) => new Map(m).set(path, open)),
    edit: (segs, path, next) => {
      const st = useStore.getState()
      if (st.parsed.kind !== 'ok') return
      const root = st.parsed.value
      const updated = updateAt(root, segs, next)
      if (hasBig(root)) markBig(updated)
      st.commit(beautify(updated, st.indent))
      st.showToast(next === REMOVE ? `Deleted ${path}. Ctrl Z to undo` : `Updated ${path}`)
    },
  }

  if (parsed.kind === 'empty') return <div className="empty">Paste JSON in the Raw tab to explore it as a tree.</div>
  if (parsed.kind === 'error') return <div className="empty">Fix the JSON error first — see the status bar below.</div>
  return (
    <div className="tree-wrap">
      <div className="tree-search">
        <input
          type="search"
          className="input"
          placeholder="Search keys and values"
          aria-label="Search tree"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
        {filter && <span className="t-meta">{filter.hits.size} match{filter.hits.size === 1 ? '' : 'es'}</span>}
        <span className="spacer" />
        <span className="t-meta hide-sm">Double-click a value to edit it</span>
      </div>
      <div className="tree" data-testid="tree">
        {filter && filter.hits.size === 0 ? (
          <div className="t-meta">No key or value contains “{filter.query}”.</div>
        ) : (
          <Node value={parsed.value} depth={0} path="$" segs={[]} ctx={ctx} />
        )}
      </div>
    </div>
  )
}

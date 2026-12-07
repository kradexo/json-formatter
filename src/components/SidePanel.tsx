import { beautify, minify, type Indent } from '../lib/format'
import { computeStats, formatBytes, byteSize } from '../lib/stats'
import { useStore } from '../store'

const INDENTS: { value: Indent; label: string }[] = [
  { value: 2, label: '2 spaces' },
  { value: 4, label: '4 spaces' },
  { value: 'tab', label: 'Tab' },
]

function DocumentStats() {
  const text = useStore((s) => s.text)
  const parsed = useStore((s) => s.parsed)

  if (parsed.kind === 'empty') return <div className="stat">No document yet.</div>
  if (parsed.kind === 'error')
    return (
      <>
        <div className="stat">
          <span>Status</span>
          <b style={{ color: 'var(--err)' }}>Invalid</b>
        </div>
        <div className="stat">
          <span>Size</span>
          <b>{formatBytes(byteSize(text))}</b>
        </div>
      </>
    )

  const s = computeStats(text, parsed.value)
  const rows: [string, string | number][] = [
    ['Type', s.type],
    ['Size', formatBytes(s.bytes)],
    ['Minified', formatBytes(s.minifiedBytes)],
    ['Keys', s.keys],
    ['Depth', s.depth],
    ['Lines', s.lines],
  ]
  return rows.map(([k, v]) => (
    <div className="stat" key={k}>
      <span>{k}</span>
      <b>{v}</b>
    </div>
  ))
}

export function SidePanel() {
  const indent = useStore((s) => s.indent)
  const sortKeys = useStore((s) => s.sortKeys)
  const view = useStore((s) => s.view)

  // Settings re-apply to the current document right away, like the mockup.
  const run = (action: 'beautify' | 'minify', opts?: { indent?: Indent; sortKeys?: boolean; quiet?: boolean }) => {
    const st = useStore.getState()
    if (st.parsed.kind === 'empty') return opts?.quiet || st.showToast('Nothing to format yet')
    if (st.parsed.kind === 'error') return opts?.quiet || st.showToast('Invalid JSON — fix the error first')
    const sk = opts?.sortKeys ?? st.sortKeys
    st.setText(action === 'beautify' ? beautify(st.parsed.value, opts?.indent ?? st.indent, sk) : minify(st.parsed.value, sk))
    if (!opts?.quiet) st.showToast(action === 'beautify' ? 'Beautified' : 'Minified')
  }

  const pickIndent = (value: Indent) => {
    useStore.getState().setIndent(value)
    run('beautify', { indent: value, quiet: true })
  }

  const toggleSort = () => {
    const next = !sortKeys
    useStore.getState().setSortKeys(next)
    run('beautify', { sortKeys: next, quiet: true })
  }

  return (
    <aside className="side">
      <div className="section">
        <h3>Document</h3>
        <DocumentStats />
      </div>
      {view === 'raw' && (
        <div className="section">
          <h3>Formatting</h3>
          <div className="label">Indentation</div>
          <div className="seg">
            {INDENTS.map((i) => (
              <button key={i.label} aria-pressed={indent === i.value} onClick={() => pickIndent(i.value)}>
                {i.label}
              </button>
            ))}
          </div>
          <div className="toggle">
            Sort keys alphabetically
            <button className="switch" role="switch" aria-checked={sortKeys} aria-label="Sort keys" onClick={toggleSort} />
          </div>
          <div className="grid2">
            <button className="btn primary" onClick={() => run('beautify')}>
              ≡ Beautify
            </button>
            <button className="btn" onClick={() => run('minify')}>
              ⇲ Minify
            </button>
          </div>
        </div>
      )}
    </aside>
  )
}

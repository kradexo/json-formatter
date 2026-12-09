import { CONVERTERS, useConverted, useDiff } from '../hooks'
import { copyText, downloadText } from '../lib/files'
import { beautify, minify, restoreOrder, type Indent } from '../lib/format'
import { stringify } from '../lib/stringify'
import type { ConvertFormat } from '../store'
import { computeStats, formatBytes, byteSize } from '../lib/stats'
import { parseJson } from '../lib/validate'
import { useStore } from '../store'

/** The JSON inside a document that is one escaped string, such as "{\"a\":1}"; null when it is anything else. */
let last: { parsed: unknown; inner: unknown } = { parsed: null, inner: null }
function innerJson(parsed: ReturnType<typeof parseJson>): unknown {
  if (last.parsed === parsed) return last.inner // the side panel asks on every store change; parse once per document
  let inner: unknown = null
  if (parsed.kind === 'ok' && typeof parsed.value === 'string') {
    const r = parseJson(parsed.value)
    if (r.kind === 'ok' && r.value !== null && typeof r.value === 'object') inner = r.value
  }
  last = { parsed, inner }
  return inner
}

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
        <p className="side-note side-hint">
          Line {parsed.line}: {parsed.message}.{parsed.hint ? ` ${parsed.hint}` : ''} Repair can fix most of these.
        </p>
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

// The document as it was before "Sort keys" was switched on.
let beforeSort: { original: string; sorted: string; reference: unknown } | null = null

export function SidePanel() {
  const indent = useStore((s) => s.indent)
  const sortKeys = useStore((s) => s.sortKeys)
  const view = useStore((s) => s.view)
  // A stringified document gets "Parse string" instead, so pressing twice undoes the first press and never escapes twice
  const stringified = useStore((s) => innerJson(s.parsed) !== null)

  // Settings re-apply to the current document right away, like the mockup.
  const run = (action: 'beautify' | 'minify', opts?: { indent?: Indent; sortKeys?: boolean; quiet?: boolean }) => {
    const st = useStore.getState()
    if (st.parsed.kind === 'empty') return opts?.quiet || st.showToast('Nothing to format yet')
    if (st.parsed.kind === 'error') return opts?.quiet || st.showToast('Invalid JSON — fix the error first')
    const sk = opts?.sortKeys ?? st.sortKeys
    st.commit(action === 'beautify' ? beautify(st.parsed.value, opts?.indent ?? st.indent, sk) : minify(st.parsed.value, sk))
    if (!opts?.quiet) st.showToast(action === 'beautify' ? 'Beautified' : 'Minified')
  }

  const repairText = async () => {
    const st = useStore.getState()
    if (st.parsed.kind === 'empty') return st.showToast('Nothing to repair')
    if (st.parsed.kind === 'ok') return st.showToast('Already valid JSON')
    const { repair } = await import('../lib/repair')
    const r = repair(st.text)
    if (!r.ok) return st.showToast('Could not repair this input')
    st.commit(beautify(r.value, st.indent, st.sortKeys))
    st.showToast('Repaired')
  }

  const stringifyText = () => {
    const st = useStore.getState()
    if (st.parsed.kind !== 'ok') return st.showToast(st.parsed.kind === 'empty' ? 'Nothing to stringify' : 'Invalid JSON — try Repair')
    const inner = innerJson(st.parsed)
    if (inner !== null) {
      st.commit(beautify(inner, st.indent, st.sortKeys))
      return st.showToast('Parsed the string back into JSON')
    }
    if (typeof st.parsed.value === 'string') return st.showToast('Already a string. Stringify works on objects and arrays')
    st.commit(stringify(st.parsed.value))
    st.showToast('Stringified')
  }

  const pickIndent = (value: Indent) => {
    useStore.getState().setIndent(value)
    run('beautify', { indent: value, quiet: true })
  }

  const toggleSort = () => {
    const st = useStore.getState()
    const next = !sortKeys
    st.setSortKeys(next)
    if (next) {
      // Remember the order before sorting, so switching off can bring it back.
      const original = st.text
      const reference = st.parsed.kind === 'ok' ? st.parsed.value : undefined
      run('beautify', { sortKeys: true, quiet: true })
      beforeSort = reference === undefined ? null : { original, sorted: useStore.getState().text, reference }
      return
    }
    const saved = beforeSort
    beforeSort = null
    if (saved && st.text === saved.sorted) return st.commit(saved.original)
    if (saved && st.parsed.kind === 'ok') return st.commit(beautify(restoreOrder(st.parsed.value, saved.reference), st.indent))
  }

  return (
    <aside className="side">
      {view !== 'diff' && view !== 'jwt' && view !== 'generate' && (
        <div className="section">
          <h3>Document</h3>
          <DocumentStats />
        </div>
      )}
      {view === 'raw' && (
        <>
        <div className="section opt">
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
        </div>
        <div className="section act">
        <div className="grid2 raw-actions">
          <button className="btn primary" onClick={() => run('beautify')}>
            ≡ Beautify
          </button>
          <button className="btn" onClick={() => run('minify')}>
            ⇲ Minify
          </button>
          <button className="btn" onClick={repairText}>
            ✚ Repair
          </button>
          <button className="btn" onClick={stringifyText} title={stringified ? 'Turn the escaped string back into JSON' : 'Turn the JSON into one escaped string'}>
            {stringified ? '{ } Parse string' : '" " Stringify'}
          </button>
        </div>
        </div>
        </>
      )}
      {view === 'convert' && <ConvertPanel />}
      {view === 'diff' && <DiffPanel />}
      {view === 'generate' && (
        <div className="section">
          <h3>Dummy data</h3>
          <p className="side-note">
            <b>Like my JSON</b> copies the shape of the record in the Raw tab and fills it with new values: names stay names, emails stay emails, ids keep counting.
          </p>
          <p className="side-note" style={{ marginTop: 8 }}>
            <b>From a template</b> lets you name each field&apos;s kind, for example <code>"name": "name"</code> or <code>"age": "integer:18-60"</code>.
          </p>
        </div>
      )}
      {view === 'jwt' && (
        <div className="section">
          <h3>JWT decoder</h3>
          <p className="side-note">Paste a token to read its header, payload and expiry. Decoding happens in this browser. The signature is not verified.</p>
        </div>
      )}
    </aside>
  )
}

function ConvertPanel() {
  const format = useStore((s) => s.convertFormat)
  const setFormat = useStore((s) => s.setConvertFormat)
  const showToast = useStore((s) => s.showToast)
  const output = useConverted()
  const conv = CONVERTERS[format]

  return (
    <div className="section act">
      <h3>Convert to</h3>
      <div className="seg seg-convert">
        {(Object.keys(CONVERTERS) as ConvertFormat[]).map((f) => (
          <button key={f} aria-pressed={format === f} onClick={() => setFormat(f)}>
            {CONVERTERS[f].label}
          </button>
        ))}
      </div>
      <div className="grid2">
        <button
          className="btn primary"
          onClick={() =>
            output === null
              ? showToast('Nothing to copy')
              : copyText(output).then(() => showToast('Copied'), () => showToast('Copy blocked by browser'))
          }
        >
          ⧉ Copy
        </button>
        <button
          className="btn"
          onClick={() => (output === null ? showToast('Nothing to download') : downloadText(output, `data.${conv.ext}`, conv.mime))}
        >
          ⤓ Download
        </button>
      </div>
    </div>
  )
}

function DiffPanel() {
  const changes = useDiff()
  const setDiff = useStore((s) => s.setDiff)
  const showToast = useStore((s) => s.showToast)
  const count = (k: string) => changes?.filter((c) => c.kind === k).length ?? 0

  const useEditor = () => {
    const { text } = useStore.getState()
    if (!text.trim()) return showToast('The Raw tab is empty')
    setDiff('left', text)
    showToast('Raw tab JSON copied to Original')
  }

  const swap = () => {
    const { diffLeft, diffRight } = useStore.getState()
    setDiff('left', diffRight)
    setDiff('right', diffLeft)
  }

  return (
    <div className="section">
      <h3>Compare</h3>
      {changes === null ? (
        <div className="stat">Waiting for valid JSON on both sides.</div>
      ) : (
        <>
          <div className="stat">
            <span>Added</span>
            <b style={{ color: 'var(--ok)' }}>{count('added')}</b>
          </div>
          <div className="stat">
            <span>Removed</span>
            <b style={{ color: 'var(--err)' }}>{count('removed')}</b>
          </div>
          <div className="stat">
            <span>Changed</span>
            <b>{count('changed')}</b>
          </div>
        </>
      )}
      <div className="grid2">
        <button className="btn" onClick={useEditor}>
          Use Raw JSON
        </button>
        <button className="btn" onClick={swap}>
          ⇄ Swap
        </button>
      </div>
    </div>
  )
}

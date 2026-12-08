import { json } from '@codemirror/lang-json'
import CodeMirror from '@uiw/react-codemirror'
import { useMemo } from 'react'
import { useDiff } from '../hooks'
import type { Change } from '../lib/diff'
import { stringify as exact } from 'lossless-json'
import { jsonHighlight, navyTheme } from '../lib/lightTheme'
import { parseJson } from '../lib/validate'
import { useStore } from '../store'

const short = (v: unknown) => {
  const s = exact(v) ?? String(v)
  return s.length > 80 ? s.slice(0, 77) + '…' : s
}

function Side({ side, placeholder }: { side: 'left' | 'right'; placeholder: string }) {
  const text = useStore((s) => (side === 'left' ? s.diffLeft : s.diffRight))
  const theme = useStore((s) => s.theme)
  const setDiff = useStore((s) => s.setDiff)
  const extensions = useMemo(() => [json(), jsonHighlight], [])
  const parsed = parseJson(text)
  return (
    <div className="diff-side" data-testid={`diff-${side}`}>
      <div className="diff-head">
        <span>{side === 'left' ? 'Original' : 'Changed'}</span>
        {parsed.kind === 'error' && <span className="diff-bad">Line {parsed.line}: {parsed.message}</span>}
      </div>
      <div className="editor">
        <CodeMirror
          value={text}
          onChange={(t) => setDiff(side, t)}
          theme={theme === 'dark' ? navyTheme : 'light'}
          extensions={extensions}
          placeholder={placeholder}
          basicSetup={{ highlightActiveLine: false, autocompletion: false }}
          height="100%"
        />
      </div>
    </div>
  )
}

function ChangeRow({ c }: { c: Change }) {
  return (
    <div className={`diff-row d-${c.kind}`}>
      <span className="d-sign">{c.kind === 'added' ? '+' : c.kind === 'removed' ? '−' : '~'}</span>
      <span className="d-path">{c.path}</span>
      <span className="d-val">
        {c.kind === 'added' && short(c.after)}
        {c.kind === 'removed' && short(c.before)}
        {c.kind === 'changed' && (
          <>
            {short(c.before)} <span className="d-arrow">→</span> {short(c.after)}
          </>
        )}
      </span>
    </div>
  )
}

export function DiffView() {
  const changes = useDiff()
  return (
    <div className="diff">
      <Side side="left" placeholder="Paste the original JSON" />
      <Side side="right" placeholder="Paste the changed JSON" />
      <div className="diff-out" data-testid="diff-out">
        {changes === null && <div className="diff-hint">Paste valid JSON on both sides to compare.</div>}
        {changes?.length === 0 && <div className="diff-hint ok">✓ No differences</div>}
        {changes?.map((c, i) => <ChangeRow key={i} c={c} />)}
      </div>
    </div>
  )
}

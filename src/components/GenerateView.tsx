import { json } from '@codemirror/lang-json'
import CodeMirror from '@uiw/react-codemirror'
import { useMemo, useState } from 'react'
import { EXAMPLE_TEMPLATE, TEMPLATE_KINDS, fromTemplate, likeExample } from '../lib/fake'
import { copyText, downloadText } from '../lib/files'
import { jsonHighlight, navyTheme } from '../lib/lightTheme'
import { parseJson } from '../lib/validate'
import { useStore } from '../store'

type Mode = 'like' | 'template'
const MAX = 5000

export default function GenerateView() {
  const parsed = useStore((s) => s.parsed)
  const theme = useStore((s) => s.theme)
  const showToast = useStore((s) => s.showToast)
  const [mode, setMode] = useState<Mode>(parsed.kind === 'ok' ? 'like' : 'template')
  // Kept as text so the box can be briefly empty while typing; n is the number actually used
  const [count, setCount] = useState('50')
  const [seed, setSeed] = useState(1)
  const [template, setTemplate] = useState(EXAMPLE_TEMPLATE)
  const extensions = useMemo(() => [json(), jsonHighlight], [])
  const n = Math.min(MAX, Math.max(1, Number(count) || 1))

  const onCount = (e: React.ChangeEvent<HTMLInputElement>) => {
    let v = e.target.value.replace(/\D/g, '').replace(/^0+/, '')
    if (Number(v) > MAX) {
      v = String(MAX)
      showToast(`Up to ${MAX.toLocaleString()} records`)
    }
    // A number input keeps showing "012" when React's value is 12, so set the box directly
    if (e.target.value !== v) e.target.value = v
    setCount(v)
  }

  const result = useMemo((): { text: string; note?: string } | { error: string } => {
    if (mode === 'like') {
      if (parsed.kind === 'empty') return { error: 'Put one example record in the Raw tab (or press Sample), then come back.' }
      if (parsed.kind === 'error') return { error: 'The JSON in the Raw tab has an error. Fix it first.' }
      return { text: JSON.stringify(likeExample(parsed.value, n, seed), null, 2) }
    }
    const t = parseJson(template)
    if (t.kind !== 'ok') return { error: t.kind === 'empty' ? 'Write a template first.' : `The template is not valid JSON (line ${t.line}): ${t.message}` }
    const { data, unknown } = fromTemplate(t.value, n, seed)
    return {
      text: JSON.stringify(data, null, 2),
      note: unknown.length ? `Kept as fixed text because the kind is unknown: ${unknown.map((u) => `"${u}"`).join(', ')}` : undefined,
    }
  }, [mode, parsed, template, n, seed])

  const text = 'text' in result ? result.text : null

  return (
    <div className="generate">
      <div className="gen-bar">
        <div className="seg gen-mode" role="radiogroup" aria-label="How to make the data">
          <button aria-pressed={mode === 'like'} onClick={() => setMode('like')}>
            Like my JSON
          </button>
          <button aria-pressed={mode === 'template'} onClick={() => setMode('template')}>
            From a template
          </button>
        </div>
        <label className="gen-count">
          Records
          <input
            className="input"
            type="number"
            min={1}
            max={MAX}
            value={count}
            onChange={onCount}
            onBlur={() => !count && setCount('1')}
            aria-label="Number of records"
            title={`1 to ${MAX.toLocaleString()}`}
          />
        </label>
        {[10, 50, 100, 1000, 5000].map((c) => (
          <button key={c} className="chip" onClick={() => setCount(String(c))}>
            {c}
          </button>
        ))}
        <span className="spacer" />
        <button className="btn" onClick={() => setSeed((s) => s + 1)} title="Make new random values">
          ↻ Regenerate
        </button>
        <button className="btn" onClick={() => (text ? copyText(text).then(() => showToast(`Copied ${n} records`)) : showToast('Nothing to copy'))}>
          ⧉ Copy
        </button>
        <button className="btn" onClick={() => (text ? downloadText(text, 'dummy-data.json') : showToast('Nothing to download'))}>
          ⤓ Download
        </button>
        <button
          className="btn primary"
          onClick={() => {
            if (!text) return showToast('Nothing to open')
            useStore.getState().commit(text)
            useStore.getState().setView('raw')
            showToast(`${n} records opened in Raw. Undo brings your JSON back`)
          }}
        >
          Open in Raw
        </button>
      </div>
      <div className="gen-body">
        {mode === 'template' && (
          <div className="gen-template">
            <div className="diff-head">
              <span>Template</span>
              <button className="link-btn" onClick={() => setTemplate(EXAMPLE_TEMPLATE)}>
                Reset example
              </button>
            </div>
            <div className="editor" data-testid="template-editor">
              <CodeMirror
                value={template}
                onChange={setTemplate}
                theme={theme === 'dark' ? navyTheme : 'light'}
                extensions={extensions}
                basicSetup={{ highlightActiveLine: false, autocompletion: false }}
                height="100%"
              />
            </div>
            <div className="gen-help">
              <b>Kinds:</b> {TEMPLATE_KINDS.join(', ')}. Ranges: <code>"integer:1-100"</code>, <code>"price:100-999"</code>. Pick one:{' '}
              <code>"red|green|blue"</code>. An array like <code>["word"]</code> makes 1–4 items. Numbers, true/false and null stay fixed.
            </div>
          </div>
        )}
        <div className="gen-out" data-testid="generate-out">
          <div className="diff-head">
            <span>
              {mode === 'like' ? `${n} records shaped like the Raw tab JSON` : `${n} records from the template`}
            </span>
          </div>
          {'error' in result ? (
            <div className="empty">{result.error}</div>
          ) : (
            <>
              {result.note && <div className="warn gen-note">{result.note}</div>}
              <pre className="convert-out">{result.text.length > 200_000 ? result.text.slice(0, 200_000) + '\n… (preview cut; Copy and Download include everything)' : result.text}</pre>
            </>
          )}
        </div>
      </div>
    </div>
  )
}

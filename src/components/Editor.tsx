import { json } from '@codemirror/lang-json'
import { linter, lintGutter, type Diagnostic } from '@codemirror/lint'
import CodeMirror, { EditorView } from '@uiw/react-codemirror'
import { useMemo, useState } from 'react'
import { useStore } from '../store'
import { readFileInto } from '../actions'
import { jsonHighlight, navyTheme } from '../lib/lightTheme'

const jsonLinter = linter(
  (view): Diagnostic[] => {
    const parsed = useStore.getState().parsed
    if (parsed.kind !== 'error') return []
    const len = view.state.doc.length
    const from = Math.min(parsed.offset, len)
    const to = Math.min(from + 1, len)
    return [{ from: to === from && from > 0 ? from - 1 : from, to, severity: 'error', message: parsed.message }]
  },
  { delay: 250 },
)

const baseTheme = EditorView.theme({
  '&': { backgroundColor: 'var(--panel)' },
  '.cm-gutters': { backgroundColor: 'var(--panel)', borderRight: '1px solid var(--line)', color: 'var(--nl)' },
  '.cm-content': { padding: '12px 0' },
})

export function Editor() {
  const text = useStore((s) => s.text)
  const theme = useStore((s) => s.theme)
  const setText = useStore((s) => s.setText)
  const [dragging, setDragging] = useState(false)
  const extensions = useMemo(
    () => [json(), jsonLinter, lintGutter(), baseTheme, EditorView.lineWrapping, jsonHighlight],
    [],
  )

  return (
    <div
      className="editor"
      data-testid="editor"
      onDragOver={(e) => {
        e.preventDefault()
        setDragging(true)
      }}
      onDragLeave={() => setDragging(false)}
      onDrop={(e) => {
        e.preventDefault()
        setDragging(false)
        readFileInto(e.dataTransfer.files[0])
      }}
    >
      <CodeMirror
        value={text}
        onChange={setText}
        theme={theme === 'dark' ? navyTheme : 'light'}
        extensions={extensions}
        placeholder="Paste JSON here, drop a .json file, or press ⌘O"
        basicSetup={{ foldGutter: true, highlightActiveLine: false, autocompletion: false }}
        height="100%"
      />
      {dragging && <div className="drop-hint">Drop your .json file</div>}
    </div>
  )
}

import { json } from '@codemirror/lang-json'
import { linter, lintGutter, type Diagnostic } from '@codemirror/lint'
import { search } from '@codemirror/search'
import { keymap } from '@codemirror/view'
import CodeMirror, { EditorState, EditorView, Prec } from '@uiw/react-codemirror'
import { useEffect, useMemo, useRef, useState } from 'react'
import { EmptyState } from './EmptyState'
import { openFind, setEditor } from '../lib/editorRef'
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
  // Find and replace bar, in the page's colours
  '.cm-panels': { backgroundColor: 'var(--panel)', color: 'var(--text)' },
  '.cm-panels.cm-panels-top': { borderBottom: '1px solid var(--line)' },
  '.cm-search': { display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '6px', padding: '8px 12px', fontSize: '13px' },
  '.cm-search br': { flexBasis: '100%', height: 0, content: '""' },
  '.cm-search input.cm-textfield': { background: 'var(--bg)', color: 'var(--text)', border: '1px solid var(--line)', borderRadius: '6px', padding: '5px 8px', fontSize: '13px', minWidth: '180px' },
  '.cm-search input.cm-textfield:focus': { outline: '2px solid var(--accent-line)', outlineOffset: '-1px' },
  '.cm-search .cm-button': { background: 'var(--bg)', backgroundImage: 'none', color: 'var(--text)', border: '1px solid var(--line)', borderRadius: '6px', padding: '4px 10px', fontSize: '12px', textTransform: 'capitalize' },
  '.cm-search .cm-button:hover': { background: 'var(--accent)' },
  '.cm-search label': { display: 'inline-flex', alignItems: 'center', gap: '4px', color: 'var(--muted)', fontSize: '12px', textTransform: 'capitalize' },
  '.cm-search button[name=close]': { color: 'var(--muted)', fontSize: '18px', right: '10px', top: '6px' },
  '.cm-searchMatch': { backgroundColor: 'color-mix(in srgb, var(--n) 30%, transparent)', outline: '1px solid color-mix(in srgb, var(--n) 60%, transparent)' },
  '.cm-searchMatch.cm-searchMatch-selected': { backgroundColor: 'color-mix(in srgb, var(--n) 60%, transparent)' },
})

// One undo history for the whole page: Ctrl Z in the editor steps back through typing and button changes alike
const undoKeys = Prec.highest(
  keymap.of([
    { key: 'Mod-z', run: () => (useStore.getState().undo(), true) },
    { key: 'Mod-y', run: () => (useStore.getState().redo(), true) },
    { key: 'Mod-Shift-z', run: () => (useStore.getState().redo(), true) },
    { key: 'Mod-h', run: (view) => openFind(view, 'replace') },
  ]),
)

// CodeMirror would insert a dropped file's text at the drop point; a dropped file replaces the document instead
const fileDropsReplace = EditorView.domEventHandlers({
  drop: (e) => !!e.dataTransfer?.types.includes('Files'),
})

export function Editor() {
  const text = useStore((s) => s.text)
  const theme = useStore((s) => s.theme)
  const edit = useStore((s) => s.edit)
  const commit = useStore((s) => s.commit)
  const [dragging, setDragging] = useState(false)
  // dragenter/leave fire for every child element, so count them to know when the pointer really left
  const depth = useRef(0)
  const hasFiles = (e: React.DragEvent) => e.dataTransfer.types.includes('Files')
  const extensions = useMemo(
    () => [json(), jsonLinter, lintGutter(), baseTheme, EditorView.lineWrapping, jsonHighlight, search({ top: true }), undoKeys, fileDropsReplace, EditorState.tabSize.of(5)],
    [],
  )
  useEffect(() => () => setEditor(null), [])

  return (
    <div
      className="editor"
      data-testid="editor"
      onDragEnter={(e) => {
        if (!hasFiles(e)) return
        e.preventDefault()
        depth.current++
        setDragging(true)
      }}
      onDragOver={(e) => {
        if (hasFiles(e)) e.preventDefault()
      }}
      onDragLeave={(e) => {
        if (!hasFiles(e)) return
        depth.current = Math.max(0, depth.current - 1)
        if (depth.current === 0) setDragging(false)
      }}
      onDrop={(e) => {
        if (!hasFiles(e)) return
        e.preventDefault()
        depth.current = 0
        setDragging(false)
        readFileInto(e.dataTransfer.files[0])
      }}
    >
      <CodeMirror
        value={text}
        onChange={(value, update) => {
          // Keystrokes join one undo step; a paste, Replace All or drop is a step of its own
          const typing = update.transactions.every((tr) => !tr.docChanged || tr.isUserEvent('input.type') || tr.isUserEvent('delete'))
          if (typing) edit(value)
          else commit(value)
        }}
        onCreateEditor={setEditor}
        theme={theme === 'dark' ? navyTheme : 'light'}
        extensions={extensions}
        basicSetup={{ foldGutter: true, highlightActiveLine: false, autocompletion: false, history: false, historyKeymap: false }}
        height="100%"
      />
      {!text && !dragging && <EmptyState />}
      {dragging && (
        <div className="drop-hint" data-testid="drop-hint">
          Release to open your file
        </div>
      )}
    </div>
  )
}

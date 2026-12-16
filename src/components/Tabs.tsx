import { useCallback, useEffect, useRef, useState } from 'react'
import { loadFromUrl, modKey, readFileInto } from '../actions'
import { CONVERTERS, useConverted } from '../hooks'
import { copyText, downloadText } from '../lib/files'
import { requestFind } from '../lib/editorRef'
import { Icon } from './Icons'
import { useStore, type View } from '../store'

// Ways to look at the JSON, then tools that do something with it, shown as two groups.
const TABS: { id: View; label: string }[] = [
  { id: 'raw', label: 'Raw' },
  { id: 'tree', label: 'Tree' },
  { id: 'table', label: 'Table' },
  { id: 'graph', label: 'Graph' },
]
const TOOLS: { id: View; label: string; hint: string }[] = [
  { id: 'convert', label: 'Convert', hint: 'To YAML, CSV, XML or TypeScript' },
  { id: 'query', label: 'Query', hint: 'Pick values with JSONPath' },
  { id: 'schema', label: 'Schema', hint: 'Make or check a JSON Schema' },
  { id: 'generate', label: 'Generate', hint: 'Make dummy test data' },
  { id: 'jwt', label: 'JWT', hint: 'Decode a token' },
  { id: 'diff', label: 'Compare', hint: 'Compare two JSON documents' },
]

/** Closes a popup on an outside click or Escape. */
function useDismiss(open: boolean, ref: React.RefObject<HTMLElement | null>, close: () => void) {
  useEffect(() => {
    if (!open) return
    const onDown = (e: MouseEvent) => ref.current?.contains(e.target as Node) || close()
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && close()
    document.addEventListener('mousedown', onDown)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('mousedown', onDown)
      document.removeEventListener('keydown', onKey)
    }
  }, [open, ref, close])
}

// Keyboard undo outside the code editors, which keep their own undo for typing
const inEditable = (el: EventTarget | null) =>
  el instanceof HTMLElement && (el.isContentEditable || !!el.closest('.cm-editor, input, textarea'))

/** One "Actions" menu for the file things: open, load from a URL, export and clear. */
function ActionsMenu({ onFile, onExport, onClear }: { onFile: () => void; onExport: () => void; onClear: () => void }) {
  const [open, setOpen] = useState(false)
  const [urlOpen, setUrlOpen] = useState(false)
  const [url, setUrl] = useState('')
  // Fixed position: the tab row scrolls sideways and would clip an absolutely placed menu
  const [pos, setPos] = useState({ top: 0, right: 0 })
  const ref = useRef<HTMLDivElement>(null)
  const close = useCallback(() => {
    setOpen(false)
    setUrlOpen(false)
  }, [])
  useDismiss(open, ref, close)
  const run = (fn: () => void) => () => {
    close()
    fn()
  }

  return (
    <div className="menu-wrap" ref={ref}>
      <button
        className="tab-act actions-btn"
        onClick={(e) => {
          const r = e.currentTarget.getBoundingClientRect()
          setPos({ top: r.bottom + 6, right: Math.max(8, window.innerWidth - r.right) })
          setOpen(!open)
          setUrlOpen(false)
        }}
        aria-label="Actions"
        title="Open, export, clear"
        aria-haspopup="menu"
        aria-expanded={open}
      >
        Actions <Icon name="chevron" size={14} />
      </button>
      {open && (
        <div className="menu" role="menu" aria-label="Actions" style={pos}>
          <button className="menu-item" role="menuitem" onClick={run(onFile)}>
            <Icon name="upload" /> Open a file <kbd>{modKey}O</kbd>
          </button>
          <button className="menu-item" role="menuitem" aria-expanded={urlOpen} onClick={() => setUrlOpen(!urlOpen)}>
            <Icon name="link" /> Load from a URL
          </button>
          {urlOpen && (
            <form
              className="url-form"
              onSubmit={(e) => {
                e.preventDefault()
                close()
                loadFromUrl(url)
              }}
            >
              <label htmlFor="url-input">Address of a .json file</label>
              <div className="url-row">
                <input
                  id="url-input"
                  type="url"
                  required
                  placeholder="https://api.example.com/data.json"
                  value={url}
                  onChange={(e) => setUrl(e.target.value)}
                  autoFocus
                />
                <button className="btn primary" type="submit">
                  Load
                </button>
              </div>
              <small>Your browser fetches it directly. The site must allow cross-site requests (CORS).</small>
            </form>
          )}
          <button className="menu-item" role="menuitem" onClick={run(onExport)}>
            <Icon name="download" /> Export as a file
          </button>
          <hr className="menu-sep" />
          <button className="menu-item danger" role="menuitem" onClick={run(onClear)}>
            <Icon name="trash" /> Clear
          </button>
        </div>
      )}
    </div>
  )
}

export function Tabs() {
  const view = useStore((s) => s.view)
  const setView = useStore((s) => s.setView)
  const text = useStore((s) => s.text)
  const format = useStore((s) => s.convertFormat)
  const showToast = useStore((s) => s.showToast)
  const canUndo = useStore((s) => s.past.length > 0)
  const canRedo = useStore((s) => s.future.length > 0)
  const converted = useConverted(view === 'convert')
  const fileRef = useRef<HTMLInputElement>(null)
  // Phone only: the second group of tabs folds away behind a Tools button
  const [toolsOpen, setToolsOpen] = useState(false)
  const activeTool = TOOLS.find((t) => t.id === view)

  const isConvert = view === 'convert'
  const output = isConvert ? converted : text.trim() ? text : null

  const copy = () => {
    if (output === null) return showToast('Nothing to copy')
    copyText(output).then(
      () => showToast('Copied'),
      () => showToast('Copy blocked by browser'),
    )
  }

  const exportFile = () => {
    if (output === null) return showToast('Nothing to export')
    if (isConvert) downloadText(output, `data.${CONVERTERS[format].ext}`, CONVERTERS[format].mime)
    else downloadText(output, 'data.json')
  }

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (!(e.metaKey || e.ctrlKey)) return
      const key = e.key.toLowerCase()
      if (key === 'o') {
        e.preventDefault()
        fileRef.current?.click()
      } else if ((key === 'z' || key === 'y') && !inEditable(e.target)) {
        e.preventDefault()
        if (key === 'y' || e.shiftKey) useStore.getState().redo()
        else useStore.getState().undo()
      }
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [])

  // ?url=https://… opens that JSON on load (nothing is stored on a server)
  useEffect(() => {
    const url = new URLSearchParams(location.search).get('url')
    if (url) loadFromUrl(url)
  }, [])

  const clear = () => {
    const st = useStore.getState()
    if (view === 'diff') {
      if (!st.diffLeft && !st.diffRight) return showToast('Already empty')
      st.setDiff('left', '')
      st.setDiff('right', '')
      return showToast('Diff cleared')
    }
    if (view === 'jwt') {
      if (!st.jwtText) return showToast('Already empty')
      st.setJwtText('')
      return showToast('Token cleared')
    }
    if (!st.text) return showToast('Already empty')
    useStore.getState().commit('')
    showToast('Cleared')
  }

  return (
    <nav className={toolsOpen ? 'tabs tools-open' : 'tabs'} role="tablist">
      <div className="tab-group" aria-label="Views">
        {TABS.map((t) => (
          <button key={t.id} role="tab" className="tab" aria-selected={view === t.id} onClick={() => setView(t.id)}>
            {t.label}
          </button>
        ))}
      </div>
      <span className="tab-sep" aria-hidden="true" />
      <button
        className={activeTool ? 'tools-toggle active' : 'tools-toggle'}
        aria-expanded={toolsOpen}
        aria-controls="tool-tabs"
        aria-label="More tools"
        title={activeTool ? `More tools (now: ${activeTool.label})` : 'More tools'}
        onClick={() => setToolsOpen(!toolsOpen)}
      >
        <span className={toolsOpen ? 'chev open' : 'chev'}>
          <Icon name="chevron" size={18} />
        </span>
      </button>
      <div className="tab-group tools-group" id="tool-tabs" aria-label="Tools">
        {TOOLS.map((t) => (
          <button key={t.id} role="tab" className="tab" aria-selected={view === t.id} title={t.hint}
            onClick={() => {
              setView(t.id)
              setToolsOpen(false)
            }}
          >
            {t.label}
          </button>
        ))}
      </div>
      <div className="spacer" />
      <div className="tab-tools">
        <button className="tab-act icon" onClick={() => useStore.getState().undo()} disabled={!canUndo} aria-label="Undo" title="Undo (Ctrl Z)">
          <Icon name="undo" />
        </button>
        <button className="tab-act icon" onClick={() => useStore.getState().redo()} disabled={!canRedo} aria-label="Redo" title="Redo (Ctrl Y)">
          <Icon name="redo" />
        </button>
        <button
          className="tab-act icon"
          onClick={() => {
            if (view !== 'raw') setView('raw')
            requestFind()
          }}
          aria-label="Find"
          title="Find and replace (Ctrl F, Ctrl H)"
        >
          <Icon name="search" />
        </button>
        <button className="tab-act" onClick={copy} aria-label="Copy" title="Copy">
          <Icon name="copy" /> Copy
        </button>
        <ActionsMenu onFile={() => fileRef.current?.click()} onExport={exportFile} onClear={clear} />
        <button className="tab-act" data-install aria-label="Install app" title="Install app">⤓ <span className="hide-sm">Install</span></button>
      </div>
      <input
        ref={fileRef}
        type="file"
        accept=".json,application/json,text/plain"
        hidden
        data-testid="file-input"
        onChange={(e) => {
          readFileInto(e.target.files?.[0])
          // Compare, Schema and JWT have their own inputs, so show the imported file in Raw
          if (view === 'diff' || view === 'schema' || view === 'jwt' || view === 'generate') setView('raw')
          e.target.value = ''
        }}
      />
    </nav>
  )
}

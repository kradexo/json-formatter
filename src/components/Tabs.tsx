import { useCallback, useEffect, useRef, useState } from 'react'
import { loadFromUrl, readFileInto } from '../actions'
import { CONVERTERS, useConverted } from '../hooks'
import { copyText, downloadText } from '../lib/files'
import { beautify } from '../lib/format'
import { SAMPLE } from '../lib/sample'
import { useStore, type View } from '../store'

// Four ways to look at the JSON stay in view; the tools that do something with it sit in one menu.
const TABS: { id: View; label: string }[] = [
  { id: 'raw', label: 'Raw' },
  { id: 'tree', label: 'Tree' },
  { id: 'table', label: 'Table' },
  { id: 'graph', label: 'Graph' },
]
const TOOLS: { id: View; label: string; hint: string }[] = [
  { id: 'convert', label: 'Convert', hint: 'To YAML, CSV, XML or TypeScript' },
  { id: 'diff', label: 'Diff', hint: 'Compare two JSON documents' },
  { id: 'query', label: 'Query', hint: 'Pick values with JSONPath' },
  { id: 'schema', label: 'Schema', hint: 'Make or check a JSON Schema' },
  { id: 'jwt', label: 'JWT', hint: 'Decode a token' },
  { id: 'generate', label: 'Generate', hint: 'Make dummy test data' },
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

function ToolsMenu({ view, setView }: { view: View; setView: (v: View) => void }) {
  const [open, setOpen] = useState(false)
  const [pos, setPos] = useState({ top: 0, left: 0 })
  const ref = useRef<HTMLDivElement>(null)
  const close = useCallback(() => setOpen(false), [])
  useDismiss(open, ref, close)
  const active = TOOLS.find((t) => t.id === view)

  return (
    <div className="menu-wrap" ref={ref}>
      <button
        role="tab"
        className="tab tools-tab"
        aria-selected={!!active}
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={(e) => {
          const r = e.currentTarget.getBoundingClientRect()
          setPos({ top: r.bottom + 6, left: Math.max(8, Math.min(r.left, window.innerWidth - 308)) })
          setOpen(!open)
        }}
      >
        {active ? active.label : 'Tools'} <span className="caret">▾</span>
      </button>
      {open && (
        <div className="menu tools-menu" role="menu" aria-label="Tools" style={pos}>
          {TOOLS.map((t) => (
            <button
              key={t.id}
              role="menuitem"
              className="tool-item"
              aria-current={view === t.id}
              onClick={() => {
                setOpen(false)
                setView(t.id)
              }}
            >
              <b>{t.label}</b>
              <span>{t.hint}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  )
}

// Keyboard undo outside the code editors, which keep their own undo for typing
const inEditable = (el: EventTarget | null) =>
  el instanceof HTMLElement && (el.isContentEditable || !!el.closest('.cm-editor, input, textarea'))

function ImportMenu({ onFile }: { onFile: () => void }) {
  const [open, setOpen] = useState(false)
  const [url, setUrl] = useState('')
  // Fixed position: the tab row scrolls sideways and would clip an absolutely placed menu
  const [pos, setPos] = useState({ top: 0, right: 0 })
  const ref = useRef<HTMLDivElement>(null)
  const close = useCallback(() => setOpen(false), [])
  useDismiss(open, ref, close)

  return (
    <div className="menu-wrap" ref={ref}>
      <button
        className="tab-act"
        onClick={(e) => {
          const r = e.currentTarget.getBoundingClientRect()
          setPos({ top: r.bottom + 6, right: Math.max(8, window.innerWidth - r.right) })
          setOpen(!open)
        }}
        aria-label="Import"
        aria-expanded={open}
      >
        ⤒ <span className="hide-sm">Import</span>
      </button>
      {open && (
        <div className="menu" role="dialog" aria-label="Import JSON" style={pos}>
          <button
            className="btn"
            onClick={() => {
              setOpen(false)
              onFile()
            }}
          >
            📄 Choose a file <kbd>Ctrl O</kbd>
          </button>
          <form
            className="url-form"
            onSubmit={(e) => {
              e.preventDefault()
              setOpen(false)
              loadFromUrl(url)
            }}
          >
            <label htmlFor="url-input">Or load from a URL</label>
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
    if (!useStore.getState().text) return showToast('Already empty')
    useStore.getState().commit('')
    showToast('Cleared')
  }

  const loadSample = () => {
    const { indent, commit } = useStore.getState()
    commit(beautify(SAMPLE, indent))
    showToast('Sample loaded')
  }

  return (
    <nav className="tabs" role="tablist">
      {TABS.map((t) => (
        <button key={t.id} role="tab" className="tab" aria-selected={view === t.id} onClick={() => setView(t.id)}>
          {t.label}
        </button>
      ))}
      <ToolsMenu view={view} setView={setView} />
      <div className="spacer" />
      <button className="tab-act icon" onClick={() => useStore.getState().undo()} disabled={!canUndo} aria-label="Undo" title="Undo (Ctrl Z)">
        ↶
      </button>
      <button className="tab-act icon" onClick={() => useStore.getState().redo()} disabled={!canRedo} aria-label="Redo" title="Redo (Ctrl Y)">
        ↷
      </button>
      <button className="tab-act" onClick={loadSample} aria-label="Sample">
        ✦ <span className="hide-sm">Sample</span>
      </button>
      <ImportMenu onFile={() => fileRef.current?.click()} />
      <button className="tab-act" onClick={exportFile} aria-label="Export">
        ⤓ <span className="hide-sm">Export</span>
      </button>
      <button className="tab-act" onClick={copy} aria-label="Copy">
        ⧉ <span className="hide-sm">Copy</span>
      </button>
      <button className="tab-act" onClick={clear} aria-label="Clear">
        ✕ <span className="hide-sm">Clear</span>
      </button>
      <input
        ref={fileRef}
        type="file"
        accept=".json,application/json,text/plain"
        hidden
        data-testid="file-input"
        onChange={(e) => {
          readFileInto(e.target.files?.[0])
          // Diff, Schema and JWT have their own inputs, so show the imported file in Raw
          if (view === 'diff' || view === 'schema' || view === 'jwt' || view === 'generate') setView('raw')
          e.target.value = ''
        }}
      />
    </nav>
  )
}

import { useEffect, useRef } from 'react'
import { readFileInto } from '../actions'
import { beautify } from '../lib/format'
import { SAMPLE } from '../lib/sample'
import { useStore, type View } from '../store'

const TABS: { id: View; label: string }[] = [
  { id: 'raw', label: 'Raw' },
  { id: 'tree', label: 'Tree' },
  { id: 'diff', label: 'Diff' },
  { id: 'convert', label: 'Convert' },
]

export function Tabs() {
  const view = useStore((s) => s.view)
  const setView = useStore((s) => s.setView)
  const fileRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'o') {
        e.preventDefault()
        fileRef.current?.click()
      }
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [])

  const loadSample = () => {
    const { indent, setText, showToast } = useStore.getState()
    setText(beautify(SAMPLE, indent))
    showToast('Sample loaded')
  }

  return (
    <nav className="tabs" role="tablist">
      {TABS.map((t) => (
        <button key={t.id} role="tab" className="tab" aria-selected={view === t.id} onClick={() => setView(t.id)}>
          {t.label}
        </button>
      ))}
      <div className="spacer" />
      <button className="tab-act" onClick={() => fileRef.current?.click()} aria-label="Open">
        📂 <span className="hide-sm">Open</span>
      </button>
      <button className="tab-act" onClick={loadSample} aria-label="Sample">
        ✦ <span className="hide-sm">Sample</span>
      </button>
      <input
        ref={fileRef}
        type="file"
        accept=".json,application/json,text/plain"
        hidden
        data-testid="file-input"
        onChange={(e) => {
          readFileInto(e.target.files?.[0])
          e.target.value = ''
        }}
      />
    </nav>
  )
}

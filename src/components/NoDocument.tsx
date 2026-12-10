import { loadSample, modKey, openFilePicker, pasteFromClipboard } from '../actions'
import { useStore } from '../store'

/** What the views other than Raw show when there is nothing to display: they can get JSON in right here. */
export function NoDocument({ what }: { what: string }) {
  const kind = useStore((s) => s.parsed.kind)
  const setView = useStore((s) => s.setView)

  if (kind === 'error')
    return (
      <div className="empty">
        <div className="empty-card">
          <p className="empty-sub">Fix the JSON error first — see the status bar below.</p>
          <button className="btn primary" onClick={() => setView('raw')}>
            Go to Raw
          </button>
        </div>
      </div>
    )

  return (
    <div className="empty">
      <div className="empty-card">
        <h2 className="empty-title">No JSON yet</h2>
        <p className="empty-sub">Paste it here with {modKey}V, or pick an option to {what}.</p>
        <div className="empty-actions">
          <button className="btn primary" onClick={pasteFromClipboard}>
            Paste
          </button>
          <button className="btn" onClick={openFilePicker}>
            Open file
          </button>
          <button className="btn" onClick={loadSample}>
            Try an example
          </button>
        </div>
      </div>
    </div>
  )
}

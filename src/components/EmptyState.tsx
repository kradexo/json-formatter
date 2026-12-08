import { loadSample, modKey, openFilePicker, pasteFromClipboard } from '../actions'

export function EmptyState() {
  return (
    <div className="empty-state" data-testid="empty-state">
      <div className="empty-card">
        <div className="empty-icon" aria-hidden="true">
          <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
            <path d="M14 3v4a1 1 0 0 0 1 1h4" />
            <path d="M17 21H7a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h7l5 5v11a2 2 0 0 1-2 2z" />
            <path d="M12 11v6M9.5 13.5 12 11l2.5 2.5" />
          </svg>
        </div>
        <h2 className="empty-title">Drop a JSON file here</h2>
        <p className="empty-sub">or paste, type, or open one. It never leaves your device.</p>
        <div className="empty-actions">
          <button className="btn primary" onClick={openFilePicker}>
            Open file <kbd>{modKey}O</kbd>
          </button>
          <button className="btn" onClick={pasteFromClipboard}>
            Paste <kbd>{modKey}V</kbd>
          </button>
          <button className="btn" onClick={loadSample}>
            Try an example
          </button>
        </div>
      </div>
    </div>
  )
}

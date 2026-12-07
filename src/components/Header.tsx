import { copyText, downloadText } from '../lib/files'
import { useStore } from '../store'

export function Header() {
  const text = useStore((s) => s.text)
  const theme = useStore((s) => s.theme)
  const setTheme = useStore((s) => s.setTheme)
  const showToast = useStore((s) => s.showToast)

  const copy = () => {
    if (!text) return showToast('Nothing to copy')
    copyText(text).then(
      () => showToast('Copied'),
      () => showToast('Copy blocked by browser'),
    )
  }

  const exportFile = () => {
    if (!text.trim()) return showToast('Nothing to export')
    downloadText(text, 'data.json')
  }

  return (
    <header className="header">
      <div className="logo">
        <div className="logo-mark">{'{ }'}</div>
        <div>
          JSON FORMATTER<small>Validate · Format · Convert</small>
        </div>
      </div>
      <div className="spacer" />
      <button className="btn" onClick={copy}>
        ⧉ <span className="hide-sm">Copy</span>
      </button>
      <button className="btn" onClick={exportFile}>
        ⤓ <span className="hide-sm">Export</span>
      </button>
      <span className="badge hide-sm">Local</span>
      <button
        className="icon-btn"
        onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
        aria-label={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
      >
        ◐
      </button>
    </header>
  )
}

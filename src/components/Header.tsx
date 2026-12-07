import { CONVERTERS, useConverted } from '../hooks'
import { copyText, downloadText } from '../lib/files'
import { useStore } from '../store'

export function Header() {
  const text = useStore((s) => s.text)
  const theme = useStore((s) => s.theme)
  const setTheme = useStore((s) => s.setTheme)
  const showToast = useStore((s) => s.showToast)
  const view = useStore((s) => s.view)
  const format = useStore((s) => s.convertFormat)
  const converted = useConverted()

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

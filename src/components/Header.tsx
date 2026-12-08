import { useStore } from '../store'

export function Header() {
  const theme = useStore((s) => s.theme)
  const setTheme = useStore((s) => s.setTheme)

  return (
    <header className="header">
      <div className="logo">
        <div className="logo-mark">{'{ }'}</div>
        <div>
          JSON FORMATTER<small>by Kradexo</small>
        </div>
      </div>
      <h1 className="tagline">Format, validate &amp; explore JSON in your browser</h1>
      <div className="spacer" />
      <span className="badge hide-sm" title="Your JSON is never uploaded or saved on a server">Private · Local</span>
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

import { useTool } from '../hooks'
import { Feedback } from './Feedback'
import { useStore } from '../store'

export function Header() {
  const theme = useStore((s) => s.theme)
  const setTheme = useStore((s) => s.setTheme)
  const tool = useTool()

  return (
    <header className="header">
      <a className="site-home" href="/" aria-label="Kradexo home"><img src={`${import.meta.env.BASE_URL}favicon.svg`} alt="" width={26} height={26} /><b className="hide-sm">Kradexo</b></a>
      <a className="btn back-link back" href="/developer" aria-label="All Kradexo tools">←<span className="hide-sm">All tools</span></a>
      <div className="logo">
        <a className="logo-mark" href="/developer/json-formatter" aria-label="JSON Formatter home">
          {'{ }'}
        </a>
        <div>
          JSON FORMATTER<small>by Kradexo</small>
        </div>
      </div>
      <h1 className="tagline">{tool.h1}</h1>
      <div className="spacer" />
      <Feedback />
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

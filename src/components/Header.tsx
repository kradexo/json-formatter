import { useTool } from '../hooks'
import { Feedback } from './Feedback'
import { useStore } from '../store'

export function Header() {
  const theme = useStore((s) => s.theme)
  const setTheme = useStore((s) => s.setTheme)
  const tool = useTool()

  return (
    <header className="header">
      <a className="btn back-link back" href="/tools" aria-label="All Kradexo tools">←<span className="hide-sm">All tools</span></a>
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
      <button className="btn" data-install aria-label="Install app">⤓<span className="hide-sm">Install</span></button>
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

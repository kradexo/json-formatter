import { useEffect } from 'react'
import { Editor } from './components/Editor'
import { Header } from './components/Header'
import { SidePanel } from './components/SidePanel'
import { StatusBar } from './components/StatusBar'
import { Tabs } from './components/Tabs'
import { Toast } from './components/Toast'
import { useStore } from './store'

const LATER: Record<string, string> = {
  tree: 'Tree view is coming next.',
  diff: 'Diff is coming next.',
  convert: 'Convert (YAML, CSV, XML) is coming next.',
}

export default function App() {
  const view = useStore((s) => s.view)
  const theme = useStore((s) => s.theme)

  useEffect(() => {
    document.documentElement.dataset.theme = theme
  }, [theme])

  return (
    <>
      <Header />
      <section className="hero">
        <h1>
          Format, validate &amp; explore JSON — <mark>right in your browser.</mark>
        </h1>
        <p>Paste, drop or open a file. Nothing is uploaded; everything runs on this device.</p>
      </section>
      <div className="workspace">
        <div className="main">
          <Tabs />
          <div className="view">{view === 'raw' ? <Editor /> : <div className="empty">{LATER[view]}</div>}</div>
        </div>
        <SidePanel />
      </div>
      <StatusBar />
      <Toast />
    </>
  )
}

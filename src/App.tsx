import { useEffect } from 'react'
import { ConvertView } from './components/ConvertView'
import { DiffView } from './components/DiffView'
import { Editor } from './components/Editor'
import { TreeView } from './components/TreeView'
import { Header } from './components/Header'
import { SidePanel } from './components/SidePanel'
import { StatusBar } from './components/StatusBar'
import { Tabs } from './components/Tabs'
import { Toast } from './components/Toast'
import { useStore } from './store'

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
          <div className="view">
            {view === 'raw' && <Editor />}
            {view === 'tree' && <TreeView />}
            {view === 'diff' && <DiffView />}
            {view === 'convert' && <ConvertView />}
          </div>
        </div>
        <SidePanel />
      </div>
      <StatusBar />
      <Toast />
    </>
  )
}

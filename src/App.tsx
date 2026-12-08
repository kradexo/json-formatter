import { lazy, Suspense, useEffect } from 'react'
import { ConvertView } from './components/ConvertView'
import { DiffView } from './components/DiffView'
import { Editor } from './components/Editor'
import { TableView } from './components/TableView'
import { TreeView } from './components/TreeView'
import { Faq } from './components/Faq'
import { Header } from './components/Header'
import { SidePanel } from './components/SidePanel'
import { StatusBar } from './components/StatusBar'
import { Tabs } from './components/Tabs'
import { Toast } from './components/Toast'
import { useStore } from './store'

// Heavier views load on first use, so the formatter itself opens fast
const GraphView = lazy(() => import('./components/GraphView'))
const QueryView = lazy(() => import('./components/QueryView'))
const SchemaView = lazy(() => import('./components/SchemaView'))
const JwtView = lazy(() => import('./components/JwtView'))

export default function App() {
  const view = useStore((s) => s.view)
  const theme = useStore((s) => s.theme)

  useEffect(() => {
    document.documentElement.dataset.theme = theme
  }, [theme])

  return (
    <>
      <div className="app">
      <Header />
      <div className="workspace">
        <div className="main">
          <Tabs />
          <div className="view">
            {view === 'raw' && <Editor />}
            {view === 'tree' && <TreeView />}
            {view === 'table' && <TableView />}
            {view === 'diff' && <DiffView />}
            {view === 'convert' && <ConvertView />}
            <Suspense fallback={<div className="empty">Loading…</div>}>
              {view === 'graph' && <GraphView />}
              {view === 'query' && <QueryView />}
              {view === 'schema' && <SchemaView />}
              {view === 'jwt' && <JwtView />}
            </Suspense>
          </div>
        </div>
        <SidePanel />
      </div>
      <StatusBar />
      </div>
      <Faq />
      <Toast />
    </>
  )
}

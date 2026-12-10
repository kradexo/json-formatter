import { lazy, Suspense, useEffect, useRef, useState } from 'react'
import { Editor } from './components/Editor'
import { TreeView } from './components/TreeView'
import { Faq } from './components/Faq'
import { Header } from './components/Header'
import { ReplacedBanner } from './components/ReplacedBanner'
import { Icon } from './components/Icons'
import { SidePanel } from './components/SidePanel'
import { StatusBar } from './components/StatusBar'
import { Tabs } from './components/Tabs'
import { Toast } from './components/Toast'
import { useTool } from './hooks'
import { toolForPath, toolPath } from './lib/tools'
import { useStore } from './store'

// Heavier views load on first use, so the formatter itself opens fast
const TableView = lazy(() => import('./components/TableView').then((m) => ({ default: m.TableView })))
const DiffView = lazy(() => import('./components/DiffView').then((m) => ({ default: m.DiffView })))
const ConvertView = lazy(() => import('./components/ConvertView').then((m) => ({ default: m.ConvertView })))
const GraphView = lazy(() => import('./components/GraphView'))
const QueryView = lazy(() => import('./components/QueryView'))
const SchemaView = lazy(() => import('./components/SchemaView'))
const JwtView = lazy(() => import('./components/JwtView'))
const GenerateView = lazy(() => import('./components/GenerateView'))

export default function App() {
  const view = useStore((s) => s.view)
  const theme = useStore((s) => s.theme)
  // Phone only: the editor / tree / graph box can fill the whole screen
  const [expanded, setExpanded] = useState(false)

  useEffect(() => {
    if (!expanded) return
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setExpanded(false)
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [expanded])

  useEffect(() => {
    document.documentElement.dataset.theme = theme
  }, [theme])

  // Keep the address, title and description in step with the open tab, so a copied link opens the same tool.
  // Each tab switch is a browser history entry, so Back and Forward move between the tabs you opened.
  const tool = useTool()
  const firstPath = useRef(true)
  useEffect(() => {
    const path = toolPath(tool)
    if (location.pathname !== path) {
      const url = path + location.search + location.hash
      if (firstPath.current) history.replaceState(null, '', url)
      else history.pushState(null, '', url)
    }
    firstPath.current = false
    document.title = tool.title
    document.querySelector('meta[name="description"]')?.setAttribute('content', tool.description)
  }, [tool])

  useEffect(() => {
    const onPop = () => {
      const t = toolForPath(location.pathname)
      const st = useStore.getState()
      if (t.format) st.setConvertFormat(t.format)
      st.setView(t.view)
    }
    window.addEventListener('popstate', onPop)
    return () => window.removeEventListener('popstate', onPop)
  }, [])

  // Ctrl+V works on an empty Tree, Table, Graph, Query or Convert tab too, not only in the Raw editor
  useEffect(() => {
    const onPaste = (e: ClipboardEvent) => {
      const st = useStore.getState()
      if (!['tree', 'table', 'graph', 'query', 'convert'].includes(st.view) || st.parsed.kind !== 'empty') return
      if ((e.target as HTMLElement).closest?.('input, textarea, [contenteditable="true"]')) return
      const text = e.clipboardData?.getData('text/plain')
      if (!text?.trim()) return
      e.preventDefault()
      st.commit(text)
      st.showToast('Pasted')
    }
    window.addEventListener('paste', onPaste)
    return () => window.removeEventListener('paste', onPaste)
  }, [])

  return (
    <>
      <div className="app">
      <Header />
      <div className="workspace">
        <div className="main">
          <Tabs />
          <ReplacedBanner />
          <div className={expanded ? 'view-wrap expanded' : 'view-wrap'}>
          <div className="view-bar">
            <button className="tab-act" onClick={() => setExpanded(!expanded)} aria-pressed={expanded} aria-label={expanded ? 'Close full screen' : 'Expand to full screen'}>
              <Icon name={expanded ? 'shrink' : 'expand'} size={16} /> {expanded ? 'Close' : 'Expand'}
            </button>
          </div>
          <div className="view">
            {view === 'raw' && <Editor />}
            {view === 'tree' && <TreeView />}
            <Suspense fallback={<div className="empty">Loading…</div>}>
              {view === 'table' && <TableView />}
              {view === 'diff' && <DiffView />}
              {view === 'convert' && <ConvertView />}
              {view === 'graph' && <GraphView />}
              {view === 'query' && <QueryView />}
              {view === 'schema' && <SchemaView />}
              {view === 'jwt' && <JwtView />}
              {view === 'generate' && <GenerateView />}
            </Suspense>
          </div>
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

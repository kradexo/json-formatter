import { create } from 'zustand'
import type { Indent } from './lib/format'
import { toolForPath } from './lib/tools'
import { parseJson, type ParseResult } from './lib/validate'

export type View = 'raw' | 'tree' | 'table' | 'graph' | 'query' | 'diff' | 'convert' | 'schema' | 'jwt' | 'generate'
export type Theme = 'light' | 'dark'
export type ConvertFormat = 'yaml' | 'csv' | 'xml' | 'ts' | 'schema'

type State = {
  text: string
  parsed: ParseResult
  view: View
  indent: Indent
  sortKeys: boolean
  theme: Theme
  toast: { message: string; id: number } | null
  diffLeft: string
  diffRight: string
  convertFormat: ConvertFormat
  past: string[]
  future: string[]
  schemaText: string
  jwtText: string
  queryText: string
  /** Typing in the editor (CodeMirror keeps its own undo for that) */
  setText: (text: string) => void
  /** A whole-document change from a button, tree edit or import: can be undone */
  commit: (text: string) => void
  undo: () => void
  redo: () => void
  setSchemaText: (text: string) => void
  setJwtText: (text: string) => void
  setQueryText: (text: string) => void
  setDiff: (side: 'left' | 'right', text: string) => void
  setConvertFormat: (format: ConvertFormat) => void
  setView: (view: View) => void
  setIndent: (indent: Indent) => void
  setSortKeys: (sortKeys: boolean) => void
  setTheme: (theme: Theme) => void
  showToast: (message: string) => void
}

const HISTORY = 50
const SAVED_KEY = 'jf-last'
// Big documents are not saved: localStorage holds about 5 MB per site
const SAVE_LIMIT = 1_500_000

function savedText(): string {
  try {
    return localStorage.getItem(SAVED_KEY) ?? ''
  } catch {
    return ''
  }
}

let saveTimer: ReturnType<typeof setTimeout> | undefined
function saveText(text: string) {
  clearTimeout(saveTimer)
  saveTimer = setTimeout(() => {
    try {
      if (text && text.length <= SAVE_LIMIT) localStorage.setItem(SAVED_KEY, text)
      else localStorage.removeItem(SAVED_KEY)
    } catch {
      /* storage unavailable or full */
    }
  }, 400)
}

const initialText = savedText()
// The page address picks the starting tab: /json-to-csv/ opens Convert with CSV chosen
const startTool = toolForPath(location.pathname)

function initialTheme(): Theme {
  try {
    const saved = localStorage.getItem('jf-theme')
    if (saved === 'light' || saved === 'dark') return saved
  } catch {
    /* storage unavailable */
  }
  // Dark (navy) is the default look; the toggle choice is remembered
  return 'dark'
}

export const useStore = create<State>((set, get) => ({
  text: initialText,
  parsed: parseJson(initialText),
  view: startTool.view,
  indent: 2,
  sortKeys: false,
  theme: initialTheme(),
  toast: null,
  diffLeft: '',
  diffRight: '',
  convertFormat: startTool.format ?? 'yaml',
  past: [],
  future: [],
  schemaText: '',
  jwtText: '',
  queryText: '$..*',
  setText: (text) => {
    saveText(text)
    set({ text, parsed: parseJson(text) })
  },
  commit: (text) => {
    const { text: current, past } = get()
    if (text === current) return
    set({ past: [...past, current].slice(-HISTORY), future: [] })
    get().setText(text)
  },
  undo: () => {
    const { past, future, text } = get()
    if (!past.length) return get().showToast('Nothing to undo')
    set({ past: past.slice(0, -1), future: [text, ...future] })
    get().setText(past[past.length - 1])
  },
  redo: () => {
    const { past, future, text } = get()
    if (!future.length) return get().showToast('Nothing to redo')
    set({ past: [...past, text], future: future.slice(1) })
    get().setText(future[0])
  },
  setSchemaText: (schemaText) => set({ schemaText }),
  setJwtText: (jwtText) => set({ jwtText }),
  setQueryText: (queryText) => set({ queryText }),
  setDiff: (side, text) => set(side === 'left' ? { diffLeft: text } : { diffRight: text }),
  setConvertFormat: (convertFormat) => set({ convertFormat }),
  setView: (view) => set({ view }),
  setIndent: (indent) => set({ indent }),
  setSortKeys: (sortKeys) => set({ sortKeys }),
  setTheme: (theme) => {
    try {
      localStorage.setItem('jf-theme', theme)
    } catch {
      /* storage unavailable */
    }
    set({ theme })
  },
  showToast: (message) => set({ toast: { message, id: Date.now() } }),
}))

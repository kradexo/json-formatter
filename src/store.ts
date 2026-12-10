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
  /** When the last keystroke landed, so a pause starts a new undo step */
  lastEdit: number
  schemaText: string
  jwtText: string
  queryText: string
  /** The document that a query or generated result took the place of */
  replaced: { original: string; from: string } | null
  /** Makes a result the document, remembering the original */
  openResult: (text: string, from: string) => void
  dismissReplaced: () => void
  /** Replaces the document without touching the undo history */
  setText: (text: string) => void
  /** Typing in the editor: a burst of keystrokes becomes one undo step */
  edit: (text: string) => void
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

const HISTORY = 100
// Undo keeps whole copies of the document, so a few big files must not fill the memory
const HISTORY_CHARS = 40_000_000

/** The newest entries of an undo list that fit both limits. */
export function capHistory(list: string[]): string[] {
  let total = 0
  let keep = list.length
  while (keep > 0 && list.length - keep < HISTORY && total + list[keep - 1].length <= HISTORY_CHARS) total += list[--keep].length
  return list.slice(keep)
}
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
  lastEdit: 0,
  schemaText: '',
  jwtText: '',
  queryText: '$..*',
  replaced: null,
  openResult: (text, from) => {
    const { text: current, replaced, commit } = get()
    // Two results in a row still restore the JSON the person started with
    if (current.trim() && text !== current) set({ replaced: { original: replaced?.original ?? current, from } })
    commit(text)
    set({ view: 'raw' })
  },
  dismissReplaced: () => set({ replaced: null }),
  setText: (text) => {
    saveText(text)
    set({ text, parsed: parseJson(text) })
  },
  edit: (text) => {
    const { text: current, past, lastEdit } = get()
    if (text === current) return
    const now = Date.now()
    // keystrokes less than a second apart are one step; the first after a pause saves the text before it
    if (now - lastEdit > 1000) set({ past: capHistory([...past, current]) })
    set({ future: [], lastEdit: now })
    get().setText(text)
  },
  commit: (text) => {
    const { text: current, past } = get()
    if (text === current) return
    set({ past: capHistory([...past, current]), future: [], lastEdit: 0 })
    get().setText(text)
  },
  undo: () => {
    const { past, future, text } = get()
    if (!past.length) return get().showToast('Nothing to undo')
    set({ past: past.slice(0, -1), future: [text, ...future], lastEdit: 0 })
    get().setText(past[past.length - 1])
  },
  redo: () => {
    const { past, future, text } = get()
    if (!future.length) return get().showToast('Nothing to redo')
    set({ past: capHistory([...past, text]), future: future.slice(1), lastEdit: 0 })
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

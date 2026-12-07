import { create } from 'zustand'
import type { Indent } from './lib/format'
import { parseJson, type ParseResult } from './lib/validate'

export type View = 'raw' | 'tree' | 'diff' | 'convert'
export type Theme = 'light' | 'dark'
export type ConvertFormat = 'yaml' | 'csv' | 'xml'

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
  setText: (text: string) => void
  setDiff: (side: 'left' | 'right', text: string) => void
  setConvertFormat: (format: ConvertFormat) => void
  setView: (view: View) => void
  setIndent: (indent: Indent) => void
  setSortKeys: (sortKeys: boolean) => void
  setTheme: (theme: Theme) => void
  showToast: (message: string) => void
}

function initialTheme(): Theme {
  try {
    const saved = localStorage.getItem('jf-theme')
    if (saved === 'light' || saved === 'dark') return saved
  } catch {
    /* storage unavailable */
  }
  return window.matchMedia?.('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
}

export const useStore = create<State>((set) => ({
  text: '',
  parsed: { kind: 'empty' },
  view: 'raw',
  indent: 2,
  sortKeys: false,
  theme: initialTheme(),
  toast: null,
  diffLeft: '',
  diffRight: '',
  convertFormat: 'yaml',
  setText: (text) => set({ text, parsed: parseJson(text) }),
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

// The Raw tab's editor, so buttons outside it (Find) can reach it.
import { openSearchPanel } from '@codemirror/search'
import type { EditorView } from '@codemirror/view'

let current: EditorView | null = null
let pending: 'find' | 'replace' | null = null

export function setEditor(view: EditorView | null) {
  current = view
  if (view && pending) {
    const mode = pending
    pending = null
    // wait a frame so the editor is laid out before the panel opens
    requestAnimationFrame(() => openFind(view, mode))
  }
}

export function openFind(view: EditorView, mode: 'find' | 'replace' = 'find') {
  openSearchPanel(view)
  if (mode === 'replace') view.dom.querySelector<HTMLInputElement>('.cm-search input[name=replace]')?.focus()
  return true
}

export function focusEditor() {
  current?.focus()
}

/** Opens Find in the Raw editor, or asks the editor to open it as soon as it is on screen. */
export function requestFind(mode: 'find' | 'replace' = 'find') {
  if (current) openFind(current, mode)
  else pending = mode
}

import { HighlightStyle, syntaxHighlighting } from '@codemirror/language'
import { tags as t } from '@lezer/highlight'
import { EditorView } from '@codemirror/view'

// JSON colours come from CSS variables, so the editor matches the tree view in both themes
export const jsonHighlight = syntaxHighlighting(
  HighlightStyle.define([
    { tag: t.propertyName, color: 'var(--k)', fontWeight: '500' },
    { tag: t.string, color: 'var(--s)' },
    { tag: t.number, color: 'var(--n)' },
    { tag: [t.bool, t.null], color: 'var(--b)' },
    { tag: [t.brace, t.squareBracket, t.separator, t.punctuation], color: 'var(--punc)' },
  ]),
)

export const navyTheme = EditorView.theme(
  {
    '&': { color: 'var(--text)', backgroundColor: 'var(--panel)' },
    '.cm-content': { caretColor: '#60a5fa' },
    '.cm-cursor, .cm-dropCursor': { borderLeftColor: '#60a5fa' },
    '&.cm-focused > .cm-scroller > .cm-selectionLayer .cm-selectionBackground, .cm-selectionBackground, ::selection': {
      backgroundColor: '#1a3460 !important',
    },
    '.cm-activeLineGutter': { backgroundColor: '#121c30', color: 'var(--text)' },
    '.cm-matchingBracket': { backgroundColor: '#1a3460', outline: '1px solid #3b82f6' },
    '.cm-foldPlaceholder': { backgroundColor: '#121c30', border: '1px solid var(--line)', color: 'var(--muted)' },
    '.cm-tooltip': { backgroundColor: '#121c30', border: '1px solid var(--line)', color: 'var(--text)' },
    '.cm-placeholder': { color: 'var(--muted)' },
  },
  { dark: true },
)

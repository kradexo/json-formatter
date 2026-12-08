import { useEffect, useMemo, useState } from 'react'
import { diffJson } from './lib/diff'
import { toolForPath, toolForView, type Tool } from './lib/tools'
import { parseJson } from './lib/validate'
import { useStore, type ConvertFormat } from './store'

export const CONVERTERS: Record<ConvertFormat, { label: string; ext: string; mime: string }> = {
  yaml: { label: 'YAML', ext: 'yaml', mime: 'text/yaml' },
  csv: { label: 'CSV', ext: 'csv', mime: 'text/csv' },
  xml: { label: 'XML', ext: 'xml', mime: 'application/xml' },
  ts: { label: 'TS', ext: 'ts', mime: 'text/plain' },
  schema: { label: 'Schema', ext: 'schema.json', mime: 'application/schema+json' },
}

type Converters = typeof import('./lib/converters')
let converters: Promise<Converters> | null = null
const loadConverters = () => (converters ??= import('./lib/converters'))

export function useDiff() {
  const left = useStore((s) => s.diffLeft)
  const right = useStore((s) => s.diffRight)
  return useMemo(() => {
    const a = parseJson(left)
    const b = parseJson(right)
    if (a.kind !== 'ok' || b.kind !== 'ok') return null
    return diffJson(a.value, b.value)
  }, [left, right])
}

/** The tool page that matches the open tab: the current address if it fits, else the tab's own page. */
export function useTool(): Tool {
  const view = useStore((s) => s.view)
  const format = useStore((s) => s.convertFormat)
  return useMemo(() => {
    const here = toolForPath(location.pathname)
    return here.view === view && (view !== 'convert' || here.format === format) ? here : toolForView(view, format)
  }, [view, format])
}

/** The open JSON in the chosen format. Only works out a result while `active` (the Convert tab is open). */
export function useConverted(active = true): string | null {
  const parsed = useStore((s) => s.parsed)
  const format = useStore((s) => s.convertFormat)
  const [mod, setMod] = useState<Converters | null>(null)
  useEffect(() => {
    if (active && !mod) loadConverters().then(setMod)
  }, [active, mod])
  return useMemo(() => (active && mod && parsed.kind === 'ok' ? mod.RUN[format](parsed.value) : null), [active, mod, parsed, format])
}

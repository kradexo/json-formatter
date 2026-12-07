import { useMemo } from 'react'
import { toCsv } from './lib/convert/csv'
import { toXml } from './lib/convert/xml'
import { toYaml } from './lib/convert/yaml'
import { diffJson } from './lib/diff'
import { parseJson } from './lib/validate'
import { useStore, type ConvertFormat } from './store'

export const CONVERTERS: Record<ConvertFormat, { label: string; ext: string; mime: string; run: (v: unknown) => string }> = {
  yaml: { label: 'YAML', ext: 'yaml', mime: 'text/yaml', run: toYaml },
  csv: { label: 'CSV', ext: 'csv', mime: 'text/csv', run: toCsv },
  xml: { label: 'XML', ext: 'xml', mime: 'application/xml', run: toXml },
}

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

export function useConverted(): string | null {
  const parsed = useStore((s) => s.parsed)
  const format = useStore((s) => s.convertFormat)
  return useMemo(() => (parsed.kind === 'ok' ? CONVERTERS[format].run(parsed.value) : null), [parsed, format])
}

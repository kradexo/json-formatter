import { useConverted } from '../hooks'
import { useStore } from '../store'

export function ConvertView() {
  const parsed = useStore((s) => s.parsed)
  const output = useConverted()

  if (parsed.kind === 'empty') return <div className="empty">Paste JSON in the Raw tab, then pick a format on the right.</div>
  if (parsed.kind === 'error') return <div className="empty">Fix the JSON error first — see the status bar below.</div>
  return (
    <pre className="convert-out" data-testid="convert-out">
      {output}
    </pre>
  )
}

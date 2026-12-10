import { useConverted } from '../hooks'
import { useStore } from '../store'
import { NoDocument } from './NoDocument'

export function ConvertView() {
  const parsed = useStore((s) => s.parsed)
  const output = useConverted()

  if (parsed.kind !== 'ok') return <NoDocument what="convert it" />
  return (
    <pre className="convert-out" data-testid="convert-out">
      {output}
    </pre>
  )
}

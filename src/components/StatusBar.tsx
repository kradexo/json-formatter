import { useStore } from '../store'

export function StatusBar() {
  const parsed = useStore((s) => s.parsed)

  let cls = 'status'
  let text = 'Paste, type or open JSON'
  if (parsed.kind === 'ok') {
    cls += ' ok'
    text = '✓ Valid JSON'
  } else if (parsed.kind === 'error') {
    cls += ' err'
    text = `✗ Line ${parsed.line}, col ${parsed.col}: ${parsed.message}`
  }

  return (
    <footer className="statusbar">
      <div className={cls} data-testid="status" role="status">
        <span className="dot" />
        <span>{text}</span>
      </div>
      <div className="spacer" />
      <span className="hide-sm">Runs in this browser · nothing uploaded</span>
    </footer>
  )
}

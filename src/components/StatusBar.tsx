import { useStore } from '../store'

export function StatusBar() {
  const parsed = useStore((s) => s.parsed)

  let cls = 'status'
  let text = 'Paste, type or open JSON'
  let hint: string | null = null
  if (parsed.kind === 'ok') {
    cls += ' ok'
    text = '✓ Valid JSON'
  } else if (parsed.kind === 'error') {
    cls += ' err'
    text = `✗ Line ${parsed.line}, col ${parsed.col}: ${parsed.message}`
    hint = parsed.hint
  }

  return (
    <footer className="statusbar">
      <div className={cls} data-testid="status" role="status">
        <span className="dot" />
        <span>{text}</span>
      </div>
      {hint && (
        <span className="hint" data-testid="hint">
          💡 {hint} Or press Repair.
        </span>
      )}
      <div className="spacer" />
      <span className="hide-sm">Your data never leaves this browser</span>
    </footer>
  )
}

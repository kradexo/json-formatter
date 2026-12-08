import { useEffect, useRef, useState } from 'react'

// Where feedback goes. With an email set, Send opens the visitor's mail app; without one it opens a GitHub issue.
const FEEDBACK_EMAIL = ''
const ISSUES_URL = 'https://github.com/kradexo/json-formatter/issues/new'

const KINDS = ['Bug', 'Idea', 'Other'] as const
type Kind = (typeof KINDS)[number]

export function Feedback() {
  const [open, setOpen] = useState(false)
  const [kind, setKind] = useState<Kind>('Idea')
  const [message, setMessage] = useState('')
  const dialog = useRef<HTMLDialogElement>(null)

  useEffect(() => {
    const d = dialog.current
    if (!d) return
    if (open && !d.open) d.showModal()
    if (!open && d.open) d.close()
  }, [open])

  const send = () => {
    const title = `[${kind}] ${message.trim().split('\n')[0].slice(0, 70)}`
    const body = `${message.trim()}\n\n---\nPage: ${location.pathname}\nBrowser: ${navigator.userAgent}`
    const url = FEEDBACK_EMAIL
      ? `mailto:${FEEDBACK_EMAIL}?subject=${encodeURIComponent('JSON Formatter feedback ' + title)}&body=${encodeURIComponent(body)}`
      : `${ISSUES_URL}?title=${encodeURIComponent(title)}&body=${encodeURIComponent(body)}`
    window.open(url, '_blank', 'noopener')
    setOpen(false)
    setMessage('')
  }

  return (
    <>
      <button className="feedback-btn" onClick={() => setOpen(true)}>
        ✎ <span className="hide-sm">Feedback</span>
      </button>
      <dialog ref={dialog} className="feedback" aria-label="Send feedback" onClose={() => setOpen(false)}>
        <form
          method="dialog"
          onSubmit={(e) => {
            e.preventDefault()
            if (message.trim()) send()
          }}
        >
          <div className="feedback-head">
            <h2>Send feedback</h2>
            <button type="button" className="link-btn" onClick={() => setOpen(false)} aria-label="Close">
              ✕
            </button>
          </div>
          <div className="seg feedback-kind" role="radiogroup" aria-label="Kind of feedback">
            {KINDS.map((k) => (
              <button type="button" key={k} aria-pressed={kind === k} onClick={() => setKind(k)}>
                {k === 'Bug' ? '🐞 Bug' : k === 'Idea' ? '💡 Idea' : '💬 Other'}
              </button>
            ))}
          </div>
          <label htmlFor="feedback-text">What happened, or what would help?</label>
          <textarea
            id="feedback-text"
            rows={5}
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder={kind === 'Bug' ? 'Steps to see the problem, and what you expected' : 'Your idea or comment'}
            autoFocus
          />
          <small>Your JSON is not attached. Only what you type here is sent.</small>
          <button className="btn primary" type="submit" disabled={!message.trim()}>
            Send {FEEDBACK_EMAIL ? 'by email' : 'on GitHub'}
          </button>
        </form>
      </dialog>
    </>
  )
}

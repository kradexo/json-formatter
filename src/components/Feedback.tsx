import { useEffect, useRef, useState } from 'react'
import { useStore } from '../store'

// Where feedback goes. With a Google Form set, Send posts straight into it: answers land in the form's
// Sheet, and the form can email each new one. Without a form, Send opens a prefilled GitHub issue.
// action is the form's ".../formResponse" address; type, message and page are its fields' "entry.N" ids.
const GOOGLE_FORM = {
  action: 'https://docs.google.com/forms/d/e/1FAIpQLSdJZc02-WN2WJ-Bn48VzFztvR3V6r_ve5jMuBXQgcgKupf5Gg/formResponse',
  type: 'entry.1247676259',
  message: 'entry.798732777',
  page: 'entry.785490436',
}
const ISSUES_URL = 'https://github.com/kradexo/json-formatter/issues/new'

const KINDS = ['Bug', 'Idea', 'Other'] as const
type Kind = (typeof KINDS)[number]

export function Feedback() {
  const [open, setOpen] = useState(false)
  const [kind, setKind] = useState<Kind>('Idea')
  const [message, setMessage] = useState('')
  const [sending, setSending] = useState(false)
  const showToast = useStore((s) => s.showToast)
  const dialog = useRef<HTMLDialogElement>(null)

  useEffect(() => {
    const d = dialog.current
    if (!d) return
    if (open && !d.open) d.showModal()
    if (!open && d.open) d.close()
  }, [open])

  const done = () => {
    setOpen(false)
    setMessage('')
  }

  const send = async () => {
    const text = message.trim()
    if (GOOGLE_FORM.action) {
      setSending(true)
      const body = new URLSearchParams({
        [GOOGLE_FORM.type]: kind,
        [GOOGLE_FORM.message]: text,
        [GOOGLE_FORM.page]: location.pathname,
      })
      try {
        // Google does not let another site read its reply, so a request that went out counts as delivered
        await fetch(GOOGLE_FORM.action, { method: 'POST', mode: 'no-cors', body })
        showToast('Thanks! Your feedback was sent')
        done()
      } catch {
        showToast('Could not send. Check your connection and try again')
      } finally {
        setSending(false)
      }
      return
    }
    const title = `[${kind}] ${text.split('\n')[0].slice(0, 70)}`
    const body = `${text}\n\n---\nPage: ${location.pathname}\nBrowser: ${navigator.userAgent}`
    window.open(`${ISSUES_URL}?title=${encodeURIComponent(title)}&body=${encodeURIComponent(body)}`, '_blank', 'noopener')
    done()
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
            if (message.trim() && !sending) send()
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
            maxLength={4000}
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder={kind === 'Bug' ? 'Steps to see the problem, and what you expected' : 'Your idea or comment'}
            autoFocus
          />
          <small>Your JSON is not attached. Only what you type here is sent.</small>
          <button className="btn primary" type="submit" disabled={!message.trim() || sending}>
            {sending ? 'Sending…' : GOOGLE_FORM.action ? 'Send' : 'Send on GitHub'}
          </button>
        </form>
      </dialog>
    </>
  )
}

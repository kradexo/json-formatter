import { useEffect, useState } from 'react'
import { useTool } from '../hooks'
import { CONVERT_EXAMPLE, EXAMPLES, HOWTO } from '../lib/toolContent'
import { ABOUT, faqFor, relatedFor } from '../lib/toolExtra'
import { TOOLS, toolPath, type Tool, TIPS } from '../lib/tools'

/** For the converter pages: the real converter run on a small example, so the output shown is always what the tool gives. */
function ConvertExample({ tool }: { tool: Tool }) {
  const [out, setOut] = useState('')
  useEffect(() => {
    let live = true
    import('../lib/converters').then(({ RUN }) => {
      if (live && tool.format) setOut(RUN[tool.format](JSON.parse(CONVERT_EXAMPLE)))
    })
    return () => {
      live = false
    }
  }, [tool])
  if (!out) return null
  return (
    <div className="faq-example">
      <div>
        <h3>Example input</h3>
        <pre>{CONVERT_EXAMPLE}</pre>
      </div>
      <div>
        <h3>{tool.name} output</h3>
        <pre>{out}</pre>
      </div>
    </div>
  )
}

export function Faq() {
  const tool = useTool()
  return (
    <section className="faq" aria-labelledby="faq-title">
      <h2>{tool.name}</h2>
      <p className="faq-intro">{tool.intro}</p>
      {HOWTO[tool.slug] && (
        <>
          <h2>How to use {tool.name}</h2>
          <ol className="faq-steps">
            {HOWTO[tool.slug].map((step) => (
              <li key={step}>{step}</li>
            ))}
          </ol>
        </>
      )}
      {ABOUT[tool.slug] && (
        <>
          <h2>About {tool.name}</h2>
          {ABOUT[tool.slug].map((p) => (
            <p key={p} className="faq-intro">
              {p}
            </p>
          ))}
        </>
      )}
      {tool.format && <ConvertExample tool={tool} />}
      {EXAMPLES[tool.slug] && (
        <div className="faq-example">
          <div>
            <h3>Before</h3>
            <pre>{EXAMPLES[tool.slug].before}</pre>
          </div>
          <div>
            <h3>After</h3>
            <pre>{EXAMPLES[tool.slug].after}</pre>
          </div>
        </div>
      )}
      <section id="tips">
        <h2>Tips &amp; tricks</h2>
        <ul>
          {TIPS.map((t) => (
            <li key={t}>{t}</li>
          ))}
        </ul>
      </section>
      <h2 id="faq-title">{tool.name}: questions and answers</h2>
      {faqFor(tool.slug).map(([q, a]) => (
        <details key={q}>
          <summary>{q}</summary>
          <p>{a}</p>
        </details>
      ))}
      {relatedFor(tool.slug).length > 0 && (
        <>
          <h2 id="related-tools">Related tools</h2>
          <nav className="tool-links" aria-labelledby="related-tools">
            {relatedFor(tool.slug).map((t) => (
              <a key={t.slug} href={toolPath(t)}>
                {t.name}
              </a>
            ))}
          </nav>
        </>
      )}
      <h2 id="all-tools">All JSON tools</h2>
      <nav className="tool-links" aria-labelledby="all-tools">
        {TOOLS.map((t) => (
          <a key={t.slug} href={toolPath(t)} aria-current={t === tool ? 'page' : undefined}>
            {t.name}
          </a>
        ))}
      </nav>
      <p className="faq-foot">
        Keyboard: Ctrl/⌘ + O imports a file, Ctrl/⌘ + Z undoes the last action. Made by Kradexo.
      </p>
    </section>
  )
}

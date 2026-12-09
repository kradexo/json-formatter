import { useEffect, useState } from 'react'
import { useTool } from '../hooks'
import { CONVERT_EXAMPLE, HOWTO } from '../lib/toolContent'
import { TOOLS, toolPath, type Tool } from '../lib/tools'

const FAQ: [string, string][] = [
  [
    'Is my JSON safe here?',
    'Yes. Formatting, validation, tree, diff and conversion all run inside your browser. Nothing is uploaded, and there is no "save online" link that others could find. The last document is kept only in this browser\'s local storage so it is still there after a reload; press Clear to remove it.',
  ],
  [
    'How do I format or beautify JSON?',
    'Paste JSON into the Raw tab, drop a .json file on it, or press Import. Pick 2 spaces, 4 spaces or Tab, then press Beautify. Minify removes all whitespace, and Sort keys orders every object alphabetically.',
  ],
  [
    'My JSON has an error. Can it be fixed?',
    'The status bar shows the line and column of the first error. Repair fixes common problems such as single quotes, unquoted keys, trailing commas, comments and Python-style True or None.',
  ],
  [
    'How do I find a value in a large JSON file?',
    'Open the Tree tab and type in the search box. Only matching keys and values and their parents stay visible. Hover any row and press "path" to copy its JSONPath, such as $.trips[0].id.',
  ],
  [
    'Can I compare two JSON documents?',
    'Yes. The Compare tab compares two documents by structure, so key order does not matter, and lists every added, removed and changed value with its path.',
  ],
  [
    'Which formats can I convert JSON to?',
    'YAML, CSV, XML, TypeScript interfaces and JSON Schema. CSV uses the first array of objects and flattens nested keys. TypeScript and JSON Schema mark keys that are missing from some array items as optional.',
  ],
  [
    'What else can it do?',
    'Table shows an array as sortable rows. Graph draws objects as connected boxes and saves a PNG. Query runs JSONPath such as $.trips[?(@.fare > 200)]. Schema checks your JSON against a JSON Schema. JWT decodes a token and shows when it expires. Import can also load JSON from a URL, and big numbers like 12345678901234567890 keep every digit.',
  ],
]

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
      {tool.format && <ConvertExample tool={tool} />}
      <h2 id="faq-title">JSON Formatter: questions and answers</h2>
      {FAQ.map(([q, a]) => (
        <details key={q}>
          <summary>{q}</summary>
          <p>{a}</p>
        </details>
      ))}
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

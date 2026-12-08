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
    'Yes. The Diff tab compares two documents by structure, so key order does not matter, and lists every added, removed and changed value with its path.',
  ],
  [
    'Which formats can I convert JSON to?',
    'YAML, CSV, XML and TypeScript interfaces. CSV uses the first array of objects and flattens nested keys. TypeScript marks keys that are missing from some array items as optional.',
  ],
]

export function Faq() {
  return (
    <section className="faq" aria-labelledby="faq-title">
      <h2 id="faq-title">JSON Formatter: questions and answers</h2>
      {FAQ.map(([q, a]) => (
        <details key={q}>
          <summary>{q}</summary>
          <p>{a}</p>
        </details>
      ))}
      <p className="faq-foot">
        Keyboard: Ctrl/⌘ + O imports a file. Made by Kradexo.
      </p>
    </section>
  )
}
